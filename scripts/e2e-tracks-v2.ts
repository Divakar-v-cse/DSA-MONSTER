/**
 * End-to-end check of the 8-stage Learning Tracks flow (API only):
 * read -> visual -> code -> teacher -> solve one problem -> logic problems -> mastery test -> complete.
 * Runs for every language with a fresh student and real judge executions in that language.
 *
 *   npx tsx scripts/e2e-tracks-v2.ts [python|c|cpp|java|javascript ...]
 */
import { LANG_TRACKS } from '../apps/api/prisma/data/langtrack/index';
import type { AuthoredTopic } from '../apps/api/prisma/data/langtrack-types';

const BASE = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // per-run client IP: isolates shared (Redis) rate-limit buckets between runs
const requested = process.argv.slice(2).filter((a) => ['python', 'c', 'cpp', 'java', 'javascript'].includes(a));
const langs = (requested.length ? requested : ['python', 'javascript', 'c', 'cpp', 'java']) as (keyof typeof LANG_TRACKS)[];

let passed = 0;
const failures: string[] = [];
function check(name: string, ok: any, detail?: any) {
  if (ok) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failures.push(name);
    console.log(`  FAIL  ${name}${detail !== undefined ? ' -> ' + JSON.stringify(detail).slice(0, 400) : ''}`);
  }
}

type Res = { status: number; body: any; cookie: string };
async function call(method: string, path: string, cookie = '', body?: any): Promise<Res> {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'x-forwarded-for': RUN_IP, ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookies = typeof (res.headers as any).getSetCookie === 'function' ? (res.headers as any).getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
  const text = await res.text();
  let payload: any = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = { raw: text };
  }
  return { status: res.status, body: payload, cookie: setCookies.map((c: string) => c.split(';')[0]).join('; ') };
}

async function runLanguage(lang: keyof typeof LANG_TRACKS, stamp: string, deep: boolean) {
  const track = LANG_TRACKS[lang];
  const authored = track.topics.filter((t) => t.status === 'PUBLISHED') as AuthoredTopic[];
  const topic = authored[0];
  const second = authored[1];
  console.log(`\n=== ${lang.toUpperCase()} · ${topic.slug} ===`);

  const reg = await call('POST', '/auth/register', '', { name: `Track E2E ${lang}`, username: `te2e_${lang === 'javascript' ? 'js' : lang}_${stamp}`, email: `te2e_${lang}_${stamp}@dsamonster.in`, password: 'Monster@123' });
  if (reg.status >= 400) throw new Error(`register failed: ${JSON.stringify(reg.body)}`);
  const me = reg.cookie;
  const base = `/tracks/${lang}/topics/${topic.slug}`;

  // --- initial state
  const open = await call('GET', base, me);
  const st = open.body.stages ?? [];
  check('topic opens with 7 gated stages; only concept is AVAILABLE', open.status === 200 && st.length === 7 && st[0].status === 'AVAILABLE' && st.slice(1).every((s: any) => s.status === 'LOCKED'), st);
  check('stage order is concept → visual → code → teacher → practice → logic → mastery', st.map((s: any) => s.stage).join(',') === 'concept,visual,code,teacher,practice,logic,mastery', st.map((s: any) => s.stage));
  check('teacher check answer key is not sent to the browser', open.body.topic?.content?.teacher?.check?.answer === undefined && open.body.topic?.content?.teacher?.check?.options?.length >= 2);
  check('mastery questions are sent without answers or explanations', open.body.topic?.content?.mastery?.questions?.length >= 3 && open.body.topic.content.mastery.questions.every((q: any) => q.answer === undefined && q.explain === undefined));
  check('teacher example and mastery test content are delivered in the workspace payload', !!open.body.topic?.content?.teacher?.code && !!open.body.topic?.content?.mastery?.passPercent);
  check('problems carry their kind (guided vs logic)', open.body.problems?.filter((p: any) => p.kind === 'GUIDED').length === 1 && open.body.problems.filter((p: any) => p.kind === 'LOGIC').length >= 3, open.body.problems?.map((p: any) => p.kind));

  const guided = topic.problems.find((p) => p.kind === 'GUIDED')!;
  const logic = topic.problems.filter((p) => p.kind === 'LOGIC');

  // --- lock enforcement
  const lockedTopic = await call('GET', `/tracks/${lang}/topics/${second.slug}`, me);
  check('next topic is locked until this one is completed (403 TOPIC_LOCKED)', lockedTopic.status === 403 && lockedTopic.body.code === 'TOPIC_LOCKED', lockedTopic.body?.code);
  check('teacher check is rejected before the code stage (403 STAGE_LOCKED)', (await call('POST', `${base}/teacher/check`, me, { answer: 0 })).status === 403);
  check('guided problem submission is rejected before the teacher stage', (await call('POST', `${base}/submit`, me, { problem: guided.slug, language: lang, sourceCode: guided.solution })).status === 403);
  check('run is rejected before the practice stage opens', (await call('POST', `${base}/run`, me, { problem: guided.slug, language: lang, sourceCode: guided.solution })).status === 403);
  check('mastery attempt is rejected before the logic stage is passed', (await call('POST', `${base}/mastery/attempt`, me, { answers: [] })).status === 403);
  check('completing an unfinished topic is rejected with the missing stages', (await call('POST', `${base}/complete`, me, {})).status === 409);

  // --- concept, visual, code
  check('concept stage saves', (await call('POST', `${base}/progress`, me, { stage: 'concept' })).body?.progress?.conceptDone === true);
  check('visual cannot be skipped ahead of concept order guard is intact (visual after concept is allowed)', (await call('POST', `${base}/progress`, me, { stage: 'visual' })).body?.progress?.visualDone === true);
  check('code stage saves', (await call('POST', `${base}/progress`, me, { stage: 'code' })).body?.progress?.codeDone === true);

  // --- teacher check
  const teacherQ = open.body.topic.content.teacher.check;
  const wrongTeacher = (teacherQ.answer ?? 0) + 1;
  // The answer index is not in the payload, so derive it from the authored spec.
  const tWrongIdx = (topic.teacher.check.answer + 1) % topic.teacher.check.options.length;
  void wrongTeacher;
  const tBad = await call('POST', `${base}/teacher/check`, me, { answer: tWrongIdx });
  check('wrong teacher-check answer keeps the stage open with an explanation', tBad.status === 201 && tBad.body.passed === false && tBad.body.progress?.teacherDone === false && !!tBad.body.explain?.en, tBad.body?.passed);
  const tOk = await call('POST', `${base}/teacher/check`, me, { answer: topic.teacher.check.answer });
  check('correct teacher-check answer completes the stage and unlocks the problem', tOk.status === 201 && tOk.body.passed === true && tOk.body.progress?.teacherDone === true && tOk.body.stages?.find((s: any) => s.stage === 'practice')?.status === 'AVAILABLE', tOk.body?.passed);

  // --- student solves one problem (GUIDED)
  if (deep) {
    const runBad = await call('POST', `${base}/run`, me, { problem: guided.slug, language: lang, sourceCode: guided.starter });
    check('starter code runs on samples and fails with visible results', runBad.status === 201 && runBad.body.status !== 'ACCEPTED' && Array.isArray(runBad.body.results) && runBad.body.results.length >= 1, runBad.body?.status);
    const subBad = await call('POST', `${base}/submit`, me, { problem: guided.slug, language: lang, sourceCode: guided.starter });
    check('wrong solution is rejected, stage not completed, hidden tests stay hidden', subBad.body.accepted === false && subBad.body.stageFlags?.practiceDone === false && subBad.body.results.filter((r: any) => r.hidden).every((r: any) => r.input === undefined), subBad.body?.status);
    const logicBefore = await call('POST', `${base}/submit`, me, { problem: logic[0].slug, language: lang, sourceCode: logic[0].solution });
    check('logic problems are locked until the guided problem passes (403 STAGE_LOCKED)', logicBefore.status === 403 && logicBefore.body.code === 'STAGE_LOCKED', logicBefore.body?.code);
  }
  const subOk = await call('POST', `${base}/submit`, me, { problem: guided.slug, language: lang, sourceCode: guided.solution });
  check('guided problem accepted in the real runtime → practice stage complete', subOk.body.accepted === true && subOk.body.stageFlags?.practiceDone === true && subOk.body.stages?.find((s: any) => s.stage === 'logic')?.status === 'AVAILABLE', subOk.body?.status);

  // --- logic building problems
  let last: any = null;
  for (const p of logic) {
    last = await call('POST', `${base}/submit`, me, { problem: p.slug, language: lang, sourceCode: p.solution });
    if (!last.body.accepted) throw new Error(`${lang}/${p.slug} solution not accepted: ${JSON.stringify(last.body).slice(0, 300)}`);
  }
  check(`all ${logic.length} logic problems pass in ${lang} and the logic stage completes`, last?.body?.stageFlags?.logicPassed === true && last.body.logicSolved === last.body.logicTotal, last?.body?.stageFlags);

  // --- mastery test
  const mq: any[] = topic.mastery.questions;
  const mBad = await call('POST', `${base}/mastery/attempt`, me, { answers: mq.map((q) => (q.answer + 1) % q.options.length) });
  check('failing the mastery test returns score, weak tags and explanations but does not pass', mBad.status === 201 && mBad.body.passed === false && mBad.body.score < 80 && mBad.body.weakTags?.length > 0 && mBad.body.results.every((r: any) => !!r.explain?.en && r.correctAnswer >= 0) && mBad.body.progress?.masteryPassed === false, mBad.body?.score);
  check('topic cannot be completed after a failed mastery test', (await call('POST', `${base}/complete`, me, {})).status === 409);
  const mOk = await call('POST', `${base}/mastery/attempt`, me, { answers: mq.map((q) => q.answer) });
  check('passing the mastery test (100%) unlocks completion', mOk.status === 201 && mOk.body.passed === true && mOk.body.score === 100 && mOk.body.progress?.masteryPassed === true, mOk.body?.score);

  // --- completion
  const done = await call('POST', `${base}/complete`, me, {});
  check('completion succeeds with reward after all 7 stages', done.status === 201 && done.body.completed === true && done.body.reward?.xp === topic.xp && !!done.body.reward?.badgeKey, done.body?.message);
  const again = await call('POST', `${base}/complete`, me, {});
  check('repeat completion is idempotent', again.body.completed === true && again.body.alreadyCompleted === true);

  // --- persistence + next unlock
  const login = await call('POST', '/auth/login', '', { identifier: `te2e_${lang}_${stamp}@dsamonster.in`, password: 'Monster@123' });
  const after = await call('GET', base, login.cookie);
  check('after logout/login every stage flag is restored from the database', after.status === 200 && after.body.progress?.conceptDone && after.body.progress?.visualDone && after.body.progress?.codeDone && after.body.progress?.teacherDone && after.body.progress?.practiceDone && after.body.progress?.logicPassed && after.body.progress?.masteryPassed && after.body.progress?.bestMasteryScore === 100 && !!after.body.completion, after.body?.progress);
  check('completed topic stays open for revision', after.body.stages?.every((s: any) => s.status === 'DONE'));
  const next = await call('GET', `/tracks/${lang}/topics/${second.slug}`, login.cookie);
  check('next topic unlocks after completion', next.status === 200 && next.body.stages?.[0]?.status === 'AVAILABLE', next.status);
}

async function main() {
  const stamp = Date.now().toString().slice(-7);
  for (const lang of langs) {
    await runLanguage(lang, stamp, lang === 'javascript' || lang === 'python');
  }
  console.log(`\nTracks v2 E2E: ${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log(failures.map((f) => ' - ' + f).join('\n'));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('E2E crashed:', e?.message || e);
  process.exit(1);
});
