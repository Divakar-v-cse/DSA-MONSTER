/**
 * End-to-end verification of Programming Mastery → Rank → Problem Solving Arena → live execution trace.
 *   npx tsx scripts/e2e-arena.ts
 */
import { ARENA_PROBLEMS } from '../apps/api/src/arena/arena-bank';
import { LANG_TRACKS } from '../apps/api/prisma/data/langtrack/index';
import type { AuthoredTopic } from '../apps/api/prisma/data/langtrack-types';

const BASE = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // per-run client IP: isolates shared (Redis) rate-limit buckets between runs
let passed = 0;
const fails: string[] = [];
function check(name: string, ok: any, detail?: any) {
  if (ok) { passed++; console.log(`  PASS  ${name}`); } else { fails.push(name); console.log(`  FAIL  ${name}${detail !== undefined ? ' -> ' + JSON.stringify(detail).slice(0, 300) : ''}`); }
}
type Res = { status: number; body: any; cookie: string };
async function call(method: string, path: string, cookie = '', body?: any): Promise<Res> {
  const r = await fetch(BASE + path, { method, headers: { 'x-forwarded-for': RUN_IP, ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sc = typeof (r.headers as any).getSetCookie === 'function' ? (r.headers as any).getSetCookie() : [r.headers.get('set-cookie')].filter(Boolean);
  const t = await r.text();
  let b: any = null;
  try { b = t ? JSON.parse(t) : null; } catch { b = { raw: t }; }
  return { status: r.status, body: b, cookie: sc.map((c: string) => c.split(';')[0]).join('; ') };
}

async function completePythonTrack(cookie: string) {
  const topics = LANG_TRACKS.python.topics.filter((t) => t.status === 'PUBLISHED') as AuthoredTopic[];
  for (const t of topics) {
    const base = `/tracks/python/topics/${t.slug}`;
    await call('POST', `${base}/progress`, cookie, { stage: 'concept' });
    await call('POST', `${base}/progress`, cookie, { stage: 'visual' });
    await call('POST', `${base}/progress`, cookie, { stage: 'code' });
    const tc = await call('POST', `${base}/teacher/check`, cookie, { answer: t.teacher.check.answer });
    if (!tc.body.passed) throw new Error(`teacher check failed ${t.slug}`);
    for (const p of t.problems) {
      const r = await call('POST', `${base}/submit`, cookie, { problem: p.slug, language: 'python', sourceCode: p.solution });
      if (!r.body.accepted) throw new Error(`problem ${p.slug} not accepted: ${JSON.stringify(r.body).slice(0, 200)}`);
    }
    const m = await call('POST', `${base}/mastery/attempt`, cookie, { answers: t.mastery.questions.map((q) => q.answer) });
    if (!m.body.passed) throw new Error(`mastery failed ${t.slug}`);
    await call('POST', `${base}/complete`, cookie, {});
  }
}

const P = (slug: string) => ARENA_PROBLEMS.find((p) => p.slug === slug)!;

async function main() {
  const stamp = Date.now().toString().slice(-6);

  console.log('— A fresh student enters the Arena directly (no 80% gate) —');
  const reg = await call('POST', '/auth/register', '', { name: 'Arena E2E', username: `are2e_${stamp}`, email: `are2e_${stamp}@dsamonster.in`, password: 'Monster@123' });
  if (reg.status >= 400) throw new Error('register failed ' + JSON.stringify(reg.body));
  const me = reg.cookie;
  const m0 = await call('GET', '/arena/mastery', me);
  check('mastery starts at 0% with rank Code Rookie and the Arena is open (no 80% gate)', m0.status === 200 && m0.body.eligible === true && m0.body.selected?.mastery === 0 && m0.body.selected?.rank?.name === 'Code Rookie', m0.body?.selected);
  check('mastery lists languages + progress hints and never asks for an 80% gate', m0.body.languages?.length === 5 && m0.body.selected?.remaining?.length >= 1 && !m0.body.selected.remaining.some((r: string) => r.includes('80%')), m0.body?.selected?.remaining);
  const cat0 = await call('GET', '/arena/catalog', me);
  check('catalog opens for a brand-new student: Level 1 unlocked, higher levels chained by solves (no 80% gate)', cat0.status === 200 && cat0.body.eligible === true && cat0.body.levels[0].unlocked === true && cat0.body.levels.slice(1).every((l: any) => l.unlocked === false), cat0.body?.levels?.map((l: any) => `${l.level}:${l.unlocked}`));
  const runOpen = await call('POST', '/arena/problems/arena-max-in-array/run', me, { language: 'python', sourceCode: 'print(8)' });
  check('a student at 0% mastery can run Arena code (no ARENA_LOCKED) and wrong output is judged', [200, 201].includes(runOpen.status) && runOpen.body.status === 'WRONG_ANSWER' && runOpen.body.code !== 'ARENA_LOCKED', { status: runOpen.status, code: runOpen.body?.code, judged: runOpen.body?.status });
  const getLocked = await call('GET', '/arena/problems/arena-max-in-array', me);
  check('direct problem access works for a student at 0% mastery', getLocked.status === 200 && Array.isArray(getLocked.body.sampleTests), getLocked.status);

  console.log('— Programming mastery: complete the Python track (4 authored topics) —');
  await completePythonTrack(me);
  const m1 = await call('GET', '/arena/mastery', me);
  const py = m1.body.languages.find((l: any) => l.key === 'python');
  check('Python verified mastery is 100% after every stage + mastery test + coding', py.mastery === 100 && py.completedTopics === 4 && py.totalTopics === 4 && py.codingPassed === 16, py);
  check('weak topics list is empty and no requirements remain', py.weakTopics.length === 0 && py.remaining.filter((r: string) => !r.includes('projects')).length === 0, py.remaining);
  check('rank advances on verified mastery: Problem Solver (rank 6), Arena eligible', py.eligible === true && py.rank.rank === 6 && py.rank.name === 'Problem Solver' && m1.body.eligible === true, py.rank);
  check('other languages stay at 0% (no cross-language mastery)', m1.body.languages.filter((l: any) => l.key !== 'python').every((l: any) => l.mastery === 0));

  console.log('— Problem Solving Arena catalog, locks and problem view —');
  const cat = await call('GET', '/arena/catalog', me);
  const lv1 = cat.body.levels[0];
  check('catalog opens Level 1 (Beginner) with its problems and keeps higher levels locked', cat.body.eligible === true && lv1.unlocked === true && lv1.total === 15 && cat.body.levels.slice(1).every((l: any) => l.unlocked === false), cat.body.levels.map((l: any) => `${l.level}:${l.unlocked}`));
  check('catalog recommends the first unsolved beginner problem and lists external references', cat.body.recommended?.slug === 'arena-max-in-array' && cat.body.references?.length === 4 && cat.body.references.every((r: any) => /^https:\/\//.test(r.url)));
  const prob = await call('GET', '/arena/problems/arena-max-in-array', me);
  check('problem view sends statement, tags, samples, hints and 5-language starters — never hidden tests', prob.status === 200 && prob.body.statement?.includes('largest number') && prob.body.tags?.includes('arrays') && prob.body.sampleTests?.length === 1 && prob.body.testsCount === 4 && Object.keys(prob.body.starterCode || {}).sort().join(',') === 'c,cpp,java,javascript,python' && prob.body.tests === undefined);
  const lv2Locked = await call('GET', '/arena/problems/arena-binary-search', me);
  check('Level 2 problem is locked until 3 Level 1 problems are solved (403 LEVEL_LOCKED)', lv2Locked.status === 403 && lv2Locked.body.code === 'LEVEL_LOCKED', lv2Locked.body?.code);

  console.log('— Live execution trace: real line-by-line trace from the sandbox —');
  const sol = P('arena-max-in-array').solution;
  const run = await call('POST', '/arena/problems/arena-max-in-array/run', me, { language: 'python', sourceCode: sol });
  const tr = run.body.trace;
  check('run of the correct program is ACCEPTED and returns a real trace', run.status === 201 && run.body.status === 'ACCEPTED' && tr?.available === true && tr.steps.length > 8, { status: run.body?.status, steps: tr?.steps?.length });
  check('trace contains line events with file line numbers, locals and the call stack', tr.steps.some((s: any) => s.event === 'line' && s.line >= 1 && s.line <= 8 && Array.isArray(s.stack) && s.stack[0] === '<module>') && tr.steps.some((s: any) => s.locals && 'best' in s.locals));
  const bestSteps = tr.steps.filter((s: any) => s.locals && 'best' in s.locals);
  check('variable tracking reflects the real algorithm state (arr, x, best change across steps)', bestSteps.some((s: any) => Array.isArray(s.locals.arr) && s.locals.arr.length === 5) && new Set(bestSteps.map((s: any) => s.locals.best)).size >= 2, bestSteps.slice(0, 3).map((s: any) => s.locals.best));
  check('trace ends cleanly with stdout 9 and no error', tr.stdout?.trim() === '9' && tr.error === null && tr.status === 'OK', { stdout: tr.stdout, error: tr.error });

  const badCode = 'arr = [1, 2, 3]\nprint("before")\nprint(arr[5])\nprint("never")';
  const runErr = await call('POST', '/arena/problems/arena-max-in-array/run', me, { language: 'python', sourceCode: badCode, stdin: '' });
  const te = runErr.body.trace;
  check('runtime error: trace stops at the failing line with the real error type and message', te.available === true && te.status === 'RUNTIME_ERROR' && te.error?.type === 'IndexError' && te.error?.line === 3, te.error);
  const lastStep = te.steps[te.steps.length - 1];
  check('no trace steps exist after the error line (the animation must stop there)', lastStep.line <= 3 && te.steps.every((s: any) => s.line <= 3), lastStep);
  check('error run output does not include lines after the crash', !runErr.body.results[0].actual.includes('never') && runErr.body.status === 'RUNTIME_ERROR', runErr.body.results?.[0]);

  const wrong = await call('POST', '/arena/problems/arena-max-in-array/run', me, { language: 'python', sourceCode: 'print(0)' });
  check('wrong answer: run reports WRONG_ANSWER with actual vs expected (no fake success)', wrong.body.status === 'WRONG_ANSWER' && wrong.body.results[0].expected === '9' && wrong.body.results[0].actual.trim() === '0', wrong.body?.status);
  const jsSrc = [
    "const d = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);",
    'const n = d[0];',
    'const a = d.slice(1, 1 + n);',
    'let best = a[0];',
    'for (let i = 1; i < n; i++) {',
    '  if (a[i] > best) best = a[i];',
    '}',
    'console.log(best);',
  ].join('\n');
  const jsRun = await call('POST', '/arena/problems/arena-max-in-array/run', me, { language: 'javascript', sourceCode: jsSrc });
  check('JavaScript gets a real out-of-process trace from the V8 inspector (locals of the executed program)', jsRun.body.trace?.available === true && jsRun.body.trace?.steps?.length > 5 && jsRun.body.trace?.steps?.some((s: any) => s.locals && typeof s.locals.best === 'number' && s.locals.best === 9), { n: jsRun.body.trace?.steps?.length, reason: jsRun.body.trace?.reason });
  check('languages without a verified tracer (C++) get an honest "visualization unavailable" instead of a fake trace', (await call('POST', '/arena/problems/arena-max-in-array/run', me, { language: 'cpp', sourceCode: '#include <iostream>\nint main(){int n;std::cin>>n;long long b=0,x;for(int i=0;i<n;i++){std::cin>>x;if(i==0||x>b)b=x;}std::cout<<b;return 0;}' })).body.trace?.available === false);

  console.log('— Submission, hidden tests, XP and progression —');
  const sub = await call('POST', '/arena/problems/arena-max-in-array/submit', me, { language: 'python', sourceCode: sol });
  check('correct submission passes every hidden test and awards XP once', sub.body.accepted === true && sub.body.passedTests === sub.body.totalTests && sub.body.totalTests === 4 && sub.body.xpAwarded > 0 && sub.body.trace?.available === true, { a: sub.body.accepted, xp: sub.body.xpAwarded });
  check('hidden test inputs/outputs are not returned', sub.body.results.filter((r: any) => r.hidden).every((r: any) => r.input === undefined && r.expected === undefined && r.passed === true));
  const sub2 = await call('POST', '/arena/problems/arena-max-in-array/submit', me, { language: 'python', sourceCode: sol });
  check('repeat accepted submission awards no XP', sub2.body.accepted === true && sub2.body.xpAwarded === 0);
  const subBad = await call('POST', '/arena/problems/arena-max-in-array/submit', me, { language: 'python', sourceCode: 'print(123456)' });
  check('wrong submission is rejected and reports the first failing sample', subBad.body.accepted === false && subBad.body.firstFailed && subBad.body.firstFailed.expected === '9' && subBad.body.firstFailed.actual.trim() === '123456', subBad.body?.status);

  for (const slug of ['arena-sum-of-evens', 'arena-count-vowels', 'arena-reverse-string']) {
    const r = await call('POST', `/arena/problems/${slug}/submit`, me, { language: 'python', sourceCode: P(slug).solution });
    if (!r.body.accepted) throw new Error(`${slug} not accepted: ${JSON.stringify(r.body).slice(0, 300)}`);
  }
  const lv2 = await call('GET', '/arena/problems/arena-binary-search', me);
  check('solving 3 Level 1 problems unlocks Level 2', lv2.status === 200 && lv2.body.level === 2, lv2.status);
  const binSub = await call('POST', '/arena/problems/arena-binary-search/submit', me, { language: 'python', sourceCode: P('arena-binary-search').solution });
  check('binary search solution passes all hidden tests', binSub.body.accepted === true && binSub.body.totalTests === 4, binSub.body?.status);

  const cat2 = await call('GET', '/arena/catalog', me);
  check('dashboard data: solved count, by-difficulty split and level progress are served', cat2.body.solved === 5 && cat2.body.byDifficulty.BEGINNER === 4 && cat2.body.byDifficulty.EASY === 1 && cat2.body.levels[0].solved === 4 && cat2.body.levels[1].solved === 1, { solved: cat2.body?.solved, by: cat2.body?.byDifficulty });
  const hist = await call('GET', '/arena/submissions', me);
  check('submission history is recorded with status and timings', hist.body.submissions?.length >= 7 && hist.body.submissions[0].problem?.slug && hist.body.submissions[0].status, hist.body?.submissions?.length);

  // A second student with partial mastery must still get in: the 80% gate was removed, the Arena is open to everyone.
  const r2 = await call('POST', '/auth/register', '', { name: 'Half Mastery', username: `are2h_${stamp}`, email: `are2h_${stamp}@dsamonster.in`, password: 'Monster@123' });
  const me2 = r2.cookie;
  const t0 = (LANG_TRACKS.python.topics.filter((t) => t.status === 'PUBLISHED') as AuthoredTopic[])[0];
  const b2 = `/tracks/python/topics/${t0.slug}`;
  await call('POST', `${b2}/progress`, me2, { stage: 'concept' });
  await call('POST', `${b2}/progress`, me2, { stage: 'visual' });
  await call('POST', `${b2}/progress`, me2, { stage: 'code' });
  await call('POST', `${b2}/teacher/check`, me2, { answer: t0.teacher.check.answer });
  const m2 = await call('GET', '/arena/mastery', me2);
  const p2 = m2.body.languages.find((l: any) => l.key === 'python');
  check('partial mastery (stages opened, nothing passed) scores below 80% yet the Arena stays open', p2.mastery > 0 && p2.mastery < 80 && p2.eligible === true && m2.body.eligible === true, { mastery: p2.mastery, eligible: p2.eligible });
  check('a half-done student can open Arena problems (everyone has access)', (await call('GET', '/arena/problems/arena-max-in-array', me2)).status === 200);

  console.log(`\nArena E2E: ${passed} passed, ${fails.length} failed`);
  if (fails.length) { console.log(fails.map((f) => ' - ' + f).join('\n')); process.exit(1); }
}
main().catch((e) => { console.error('crashed', e?.message || e); process.exit(1); });
