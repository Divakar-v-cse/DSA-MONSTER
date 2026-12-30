/**
 * End-to-end verification of the step-by-step learning system against a running API.
 * Covers: language selection, roadmap statuses, backend lock enforcement, stage gating,
 * real code execution, completion rewards, unlocking and idempotency.
 */
const BASE = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
const LOCK_MESSAGE = 'Complete the previous topic to unlock this level.';

let passed = 0;
const failures: string[] = [];

function check(name: string, condition: any, detail?: any) {
  if (condition) {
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
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookies = typeof (res.headers as any).getSetCookie === 'function' ? (res.headers as any).getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
  const nextCookie = setCookies.map((c: string) => c.split(';')[0]).join('; ');
  let payload: any = null;
  const text = await res.text();
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = { raw: text };
  }
  return { status: res.status, body: payload, cookie: nextCookie };
}

async function login(identifier: string, password: string) {
  const r = await call('POST', '/auth/login', '', { identifier, password });
  if (r.status >= 400) throw new Error(`login failed for ${identifier}: ${JSON.stringify(r.body)}`);
  return r.cookie;
}

async function main() {
  const stamp = Date.now().toString().slice(-7);
  console.log('— Demo student (Arjun, python, 2 topics completed) —');
  const arjun = await login('student@dsamonster.in', 'Student@123');

  const langs = await call('GET', '/tracks/languages', arjun);
  check('GET /tracks/languages returns 5 languages', langs.status === 200 && langs.body.languages?.length === 5, langs.body);
  check('selected language is python', langs.body.selected === 'python', langs.body.selected);
  const py = langs.body.languages.find((l: any) => l.key === 'python');
  check('python shows 2 completed topics of 29', py?.completedTopics === 2 && py?.totalTopics === 29, py);

  const roadmap = await call('GET', '/tracks/python/roadmap', arjun);
  check('roadmap has 4 modules', roadmap.body.modules?.length === 4, roadmap.body.modules?.length);
  check('roadmap summary: 2 completed, 1 current, 26 locked', roadmap.body.summary?.completedTopics === 2 && roadmap.body.summary?.lockedTopics === 26 && roadmap.body.summary?.currentTopic?.slug === 'variables', roadmap.body.summary);
  const flat = roadmap.body.modules.flatMap((m: any) => m.topics);
  check('topic 1 COMPLETED, topic 3 CURRENT, topic 4 LOCKED', flat[0].status === 'COMPLETED' && flat[2].status === 'CURRENT' && flat[3].status === 'LOCKED', flat.slice(0, 4).map((t: any) => t.slug + ':' + t.status));

  const locked = await call('GET', '/tracks/python/topics/input-output', arjun);
  check('Arjun is blocked from the locked topic input-output (403)', locked.status === 403, locked.status);
  check('lock error message is exact', locked.body?.message === LOCK_MESSAGE, locked.body?.message);
  const lockedFar = await call('GET', '/tracks/python/topics/dynamic-programming', arjun);
  check('Arjun is blocked from topic 29 via direct URL (403)', lockedFar.status === 403 && lockedFar.body?.message === LOCK_MESSAGE, lockedFar.status);
  const lockedComplete = await call('POST', '/tracks/python/topics/input-output/complete', arjun, {});
  check('completing a locked topic is rejected (403)', lockedComplete.status === 403, lockedComplete.status);

  const current = await call('GET', '/tracks/python/topics/variables', arjun);
  check('current topic variables opens for Arjun', current.status === 200 && current.body.topic?.slug === 'variables', current.status);
  check('topic payload includes bilingual concept, visual steps, code lesson, 2 exercises', !!current.body.topic?.content?.concept?.en?.what && !!current.body.topic?.content?.concept?.kn?.what && current.body.topic?.content?.visual?.steps?.length > 2 && !!current.body.topic?.content?.code?.code && current.body.topic?.content?.exercises?.length === 2);
  check('topic includes 2 coding challenges with statements and starter code', current.body.problems?.length === 2 && !!current.body.problems[0].statement && !!current.body.problems[0].starterCode?.python, current.body.problems?.length);
  check('hidden test cases are not exposed in the topic payload', !JSON.stringify(current.body).includes('expectedOutput'));

  const earlyComplete = await call('POST', '/tracks/python/topics/variables/complete', arjun, {});
  check('completing without finishing stages is rejected (409)', earlyComplete.status === 409 && earlyComplete.body?.code === 'TOPIC_NOT_FINISHED', earlyComplete.body);
  check('409 lists all four missing stages', JSON.stringify(earlyComplete.body?.missingStages) === JSON.stringify(['concept', 'visual', 'code', 'practice']), earlyComplete.body?.missingStages);

  console.log('\n— Fresh student on the C++ track —');
  const email = `e2e_${stamp}@dsamonster.in`;
  const reg = await call('POST', '/auth/register', '', { name: 'E2E Learner', username: `e2e_${stamp}`, email, password: 'Monster@123', college: 'E2E Institute' });
  check('register returns 201 with session cookie', reg.status === 201 && !!reg.cookie, reg.status);
  const cpp = reg.cookie;

  const freshLangs = await call('GET', '/tracks/languages', cpp);
  check('new student has no selected language yet', freshLangs.body.selected === null, freshLangs.body.selected);
  const sel = await call('POST', '/tracks/select', cpp, { language: 'C++' });
  check('selecting "C++" stores language key cpp', sel.status === 201 && sel.body.selected === 'cpp', sel.body);

  const newRoad = await call('GET', '/tracks/cpp/roadmap', cpp);
  const newFlat = newRoad.body.modules.flatMap((m: any) => m.topics);
  check('new student: only topic 1 is CURRENT, topics 2..29 LOCKED', newFlat[0].status === 'CURRENT' && newFlat.slice(1).every((t: any) => t.status === 'LOCKED') && newFlat.length === 29, newFlat.slice(0, 3).map((t: any) => t.status));
  check('new student: 0 completed, 28 locked, 0%', newRoad.body.summary?.completedTopics === 0 && newRoad.body.summary?.lockedTopics === 28 && newRoad.body.summary?.percent === 0, newRoad.body.summary);

  const denyTopic2 = await call('GET', '/tracks/cpp/topics/first-program', cpp);
  check('topic 2 blocked for new student (403 + message)', denyTopic2.status === 403 && denyTopic2.body?.message === LOCK_MESSAGE, denyTopic2.body);
  const denyRun = await call('POST', '/tracks/cpp/topics/first-program/run', cpp, { problem: 'welcome-message', sourceCode: 'int main(){return 0;}' });
  check('running code on a locked topic is blocked server-side (403)', denyRun.status === 403, denyRun.status);
  const denyStage = await call('POST', '/tracks/cpp/topics/first-program/progress', cpp, { stage: 'concept' });
  check('posting stage progress to a locked topic is blocked (403)', denyStage.status === 403, denyStage.status);

  const open1 = await call('GET', '/tracks/cpp/topics/intro-setup', cpp);
  check('topic 1 opens for the new student', open1.status === 200 && open1.body.topic?.content?.code?.code?.includes('#include <iostream>'), open1.status);
  check('C++ code lesson, English + Kannada concept and 2 problems present', !!open1.body.topic?.content?.code?.explain?.length && !!open1.body.topic?.content?.concept?.kn?.rules?.length && open1.body.problems?.length === 2);

  const helloGood = '#include <iostream>\nint main() {\n    std::cout << "Hello, Monster!" << std::endl;\n    return 0;\n}';
  const sumGood = '#include <iostream>\nint main() {\n    int a, b;\n    if (!(std::cin >> a >> b)) return 0;\n    std::cout << a + b << std::endl;\n    return 0;\n}';

  const run1 = await call('POST', '/tracks/cpp/topics/intro-setup/run', cpp, { problem: 'hello-monster', language: 'cpp', sourceCode: helloGood });
  check('Run executes C++ against sample test and accepts it', run1.status === 201 && run1.body.status === 'ACCEPTED' && run1.body.passedTests === 1, run1.body);

  const wrongRun = await call('POST', '/tracks/cpp/topics/intro-setup/submit', cpp, { problem: 'sum-two-numbers', language: 'cpp', sourceCode: '#include <iostream>\nint main(){ std::cout << 0 << std::endl; return 0; }' });
  check('Submit with failing code is NOT accepted', wrongRun.status === 201 && wrongRun.body.accepted === false && wrongRun.body.status !== 'ACCEPTED', wrongRun.body.status);
  check('failing submission reports sample diff, hides hidden-test inputs', wrongRun.body.results?.[0]?.expected !== undefined && wrongRun.body.results?.some((r: any) => r.hidden && r.input === undefined) && wrongRun.body.passedTests < wrongRun.body.totalTests, wrongRun.body.results?.length);

  const mismatch = await call('POST', '/tracks/cpp/topics/intro-setup/run', cpp, { problem: 'hello-monster', language: 'python', sourceCode: helloGood });
  check('editor language must match the track language (400)', mismatch.status === 400, mismatch.body?.message);

  const sub1 = await call('POST', '/tracks/cpp/topics/intro-setup/submit', cpp, { problem: 'hello-monster', language: 'cpp', sourceCode: helloGood, integrity: { pastesBlocked: 0, bulkInsertions: 0, elapsedMs: 42000 } });
  check('hello-monster accepted with all tests passing', sub1.body.accepted === true && sub1.body.passedTests === sub1.body.totalTests && sub1.body.solvedCount === 1, sub1.body);

  const statNoStage = await call('POST', '/tracks/cpp/topics/intro-setup/complete', cpp, {});
  check('passing 1 of 2 challenges is not enough to complete (409)', statNoStage.status === 409 && statNoStage.body.unsolvedProblems?.includes('sum-two-numbers'), statNoStage.body);

  const sub2 = await call('POST', '/tracks/cpp/topics/intro-setup/submit', cpp, { problem: 'sum-two-numbers', language: 'cpp', sourceCode: sumGood });
  check('sum-two-numbers accepted; all challenges solved', sub2.body.accepted === true && sub2.body.solvedCount === 2 && sub2.body.canComplete === false && JSON.stringify(sub2.body.missingStages) === JSON.stringify(['concept', 'visual', 'code', 'practice']), sub2.body);
  const statChallengesOnly = await call('POST', '/tracks/cpp/topics/intro-setup/complete', cpp, {});
  check('solving all challenges without stages is not enough (409)', statChallengesOnly.status === 409 && statChallengesOnly.body.missingStages?.length === 4, statChallengesOnly.body);

  const badPractice = await call('POST', '/tracks/cpp/topics/intro-setup/progress', cpp, { stage: 'practice', attempts: [{ exercise: 0, text: 'only one' }] });
  check('practice stage requires attempts for both exercises (400)', badPractice.status === 400, badPractice.body?.message);

  for (const stage of ['concept', 'visual', 'code']) {
    const r = await call('POST', '/tracks/cpp/topics/intro-setup/progress', cpp, { stage });
    check(`stage ${stage} recorded`, r.status === 201 && r.body.progress?.[`${stage}Done`] === true, r.body);
  }
  const prac = await call('POST', '/tracks/cpp/topics/intro-setup/progress', cpp, { stage: 'practice', attempts: [{ exercise: 0, text: 'print("I am ready to code")' }, { exercise: 1, text: 'print twice' }] });
  check('practice stage complete with 2 attempts', prac.status === 201 && prac.body.progress?.practiceDone === true && prac.body.missingStages?.length === 0, prac.body);

  const before = await call('GET', '/tracks/progress?lang=cpp', cpp);
  const xpBefore = before.body.user?.xp ?? 0;

  const done = await call('POST', '/tracks/cpp/topics/intro-setup/complete', cpp, {});
  check('completion succeeds after all stages + challenges', done.status === 201 && done.body.completed === true && done.body.alreadyCompleted === false, done.body);
  check('reward: 100 XP, 10 evolution points, badge key, 3% progress', done.body.reward?.xp === 100 && done.body.reward?.evolutionPoints === 10 && done.body.reward?.badgeKey === 'badge--cpp--intro-setup' && done.body.reward?.percent === 3, done.body.reward);
  check('next topic payload is unlocked with title', done.body.reward?.nextTopic?.slug === 'first-program' && done.body.reward?.nextTopic?.title === 'Your First Program' && done.body.reward?.nextTopic?.locked === undefined, done.body.reward?.nextTopic);
  check('motivational messages in English and Kannada', /AMAZING! You conquered/.test(done.body.reward?.motivation?.en || '') && (done.body.reward?.motivation?.kn || '').length > 5, done.body.reward?.motivation);

  const again = await call('POST', '/tracks/cpp/topics/intro-setup/complete', cpp, {});
  check('second complete call is idempotent (no double reward)', again.status === 201 && again.body.alreadyCompleted === true && again.body.reward?.xp === 100, again.body.alreadyCompleted);

  const roadAfter = await call('GET', '/tracks/cpp/roadmap', cpp);
  const flatAfter = roadAfter.body.modules.flatMap((m: any) => m.topics);
  check('after completion: topic 1 COMPLETED, topic 2 becomes CURRENT, topic 3 LOCKED', flatAfter[0].status === 'COMPLETED' && flatAfter[1].status === 'CURRENT' && flatAfter[2].status === 'LOCKED', flatAfter.slice(0, 3).map((t: any) => t.status));
  check('roadmap summary: 1 completed, 1 current, 27 locked, 3%', roadAfter.body.summary?.completedTopics === 1 && roadAfter.body.summary?.lockedTopics === 27 && roadAfter.body.summary?.percent === 3 && roadAfter.body.summary?.currentTopic?.slug === 'first-program', roadAfter.body.summary);

  const open2 = await call('GET', '/tracks/cpp/topics/first-program', cpp);
  check('topic 2 now opens (auto-unlocked)', open2.status === 200 && open2.body.topic?.slug === 'first-program', open2.status);
  const stillLocked = await call('GET', '/tracks/cpp/topics/variables', cpp);
  check('topic 3 is still locked', stillLocked.status === 403, stillLocked.status);

  const after = await call('GET', '/tracks/progress?lang=cpp', cpp);
  check('XP increased by 100', after.body.user?.xp === xpBefore + 100, { xpBefore, xpAfter: after.body.user?.xp });
  check('evolution points credited (>= 10)', after.body.user?.evolutionPoints >= 10, after.body.user?.evolutionPoints);
  check('progress stats: solvedProblems 2, success rate 67% (2 of 3 attempts)', after.body.stats?.solvedProblems === 2 && after.body.stats?.challengeAttempts === 3 && after.body.stats?.challengeSuccessRate === 67, after.body.stats);
  check('progress shows selected language cpp and current topic', after.body.language?.key === 'cpp' && after.body.summary?.currentTopic?.slug === 'first-program' && after.body.user?.selectedLanguage === 'cpp', after.body.summary?.currentTopic);
  check('progress includes rank and level', !!after.body.user?.rank && after.body.user?.level >= 1, after.body.user);

  const reopen1 = await call('GET', '/tracks/cpp/topics/intro-setup', cpp);
  check('completed topic can be revisited with completion payload', reopen1.status === 200 && reopen1.body.completion?.badgeKey === 'badge--cpp--intro-setup' && reopen1.body.progress?.conceptDone === true, reopen1.body.completion);

  console.log('\n— Second fresh student on the JavaScript track —');
  const email2 = `e2ejs_${stamp}@dsamonster.in`;
  const reg2 = await call('POST', '/auth/register', '', { name: 'JS Learner', username: `e2ejs_${stamp}`, email: email2, password: 'Monster@123' });
  const js = reg2.cookie;
  await call('POST', '/tracks/select', js, { language: 'javascript' });
  const jsOpen = await call('GET', '/tracks/javascript/topics/intro-setup', js);
  check('JavaScript track uses JavaScript starter code', jsOpen.status === 200 && (jsOpen.body.problems?.[0]?.starterCode?.javascript || '').includes('console.log') === false && (jsOpen.body.problems?.[0]?.starterCode?.javascript || '').includes('// TODO'), jsOpen.body.problems?.[0]?.starterCode);
  const jsSub = await call('POST', '/tracks/javascript/topics/intro-setup/submit', js, { problem: 'hello-monster', language: 'javascript', sourceCode: 'console.log("Hello, Monster!");' });
  check('JavaScript submission executes and passes all tests', jsSub.body.accepted === true && jsSub.body.passedTests === jsSub.body.totalTests, jsSub.body);
  const jsSub2 = await call('POST', '/tracks/javascript/topics/intro-setup/submit', js, { problem: 'sum-two-numbers', language: 'javascript', sourceCode: "const d=require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);\nconsole.log(d[0]+d[1]);" });
  check('JavaScript sum-two-numbers accepted', jsSub2.body.accepted === true, jsSub2.body);

  console.log(`\n${passed} checks passed, ${failures.length} failed.`);
  if (failures.length) {
    console.log('Failures:\n - ' + failures.join('\n - '));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
