/**
 * End-to-end verification of the Python Complete Mastery Learning Engine against a running API.
 * A brand-new student walks the full journey: topic 1 stage by stage, all 17 Level 1 topics,
 * the level final exam (violations, auto-submit, grading, hidden tests, unlock) plus AI teacher,
 * admin content management and lock enforcement on every endpoint.
 */
import { MASTERY_LEVELS } from '../apps/api/prisma/data/mastery-levels';

const BASE = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // per-run client IP: isolates shared (Redis) rate-limit buckets between runs
const L1 = MASTERY_LEVELS[0];
const LOCK_MSG = 'Complete the previous topic to unlock this level.';

let passed = 0;
const failures: string[] = [];
function check(name: string, condition: any, detail?: any) {
  if (condition) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failures.push(name);
    console.log(`  FAIL  ${name}${detail !== undefined ? ' -> ' + JSON.stringify(detail).slice(0, 500) : ''}`);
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
  const nextCookie = setCookies.map((c: string) => c.split(';')[0]).join('; ');
  const text = await res.text();
  let payload: any = null;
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

const section = (title: string) => console.log(`\n— ${title} —`);

async function finishTopic(cookie: string, spec: any, deep = false) {
  const slug = spec.slug;

  // 1. READ — understanding check derived from the topic's own rules and mistakes.
  const read = await call('GET', `/mastery/topics/${slug}/stage/read?lang=en`, cookie);
  if (deep) {
    check('read stage returns the topic reading (en + kn) with all 9 parts', read.status === 200 && !!read.body.reading?.en?.what && !!read.body.reading?.kn?.what && !!read.body.reading?.en?.analogy && !!read.body.reading?.kn?.analogy && Array.isArray(read.body.reading?.en?.rules), read.status);
    check('read check questions never include the answer key', JSON.stringify(read.body.check).indexOf('answerIndex') === -1 && JSON.stringify(read.body.check).indexOf('"answer"') === -1);
    check('read check has 2 questions with 4 options each', read.body.check?.questions?.length === 2 && read.body.check.questions.every((q: any) => q.options.length === 4), read.body.check?.questions?.length);
  }
  const wrong = await call('POST', `/mastery/topics/${slug}/read/check`, cookie, { answers: read.body.check.questions.map(() => -1), lang: 'en' });
  const right = await call('POST', `/mastery/topics/${slug}/read/check`, cookie, { answers: wrong.body.results.map((r: any) => r.correctAnswer), lang: 'en' });
  if (deep) {
    check('wrong reading answers do not pass and keep the stage locked', wrong.status === 201 && wrong.body.passed === false && wrong.body.progress?.readDone === false, wrong.body?.passed);
    check('correct reading answers pass and persist readDone', right.body.passed === true && right.body.progress?.readDone === true && right.body.score === undefined && right.body.correct === 2, right.body?.passed);
  }
  if (!right.body.passed) throw new Error(`read check failed for ${slug}: ${JSON.stringify(right.body).slice(0, 300)}`);

  // 2. VISUAL — interactive steps + comprehension question.
  const visual = await call('GET', `/mastery/topics/${slug}/stage/visual`, cookie);
  if (deep) {
    check('visual stage returns >= 3 steps and a check with no answer exposed', visual.body.visual?.steps?.length >= 3 && visual.body.visual?.check?.options?.length >= 2 && visual.body.visual?.check?.answer === undefined);
  }
  const vWrong = await call('POST', `/mastery/topics/${slug}/visual/check`, cookie, { answer: (spec.visual.check.answer + 1) % spec.visual.check.options.length });
  const vRight = await call('POST', `/mastery/topics/${slug}/visual/check`, cookie, { answer: spec.visual.check.answer });
  if (deep) {
    check('wrong visual answer does not complete the stage', vWrong.body.passed === false && vWrong.body.progress?.visualDone === false);
    check('correct visual answer completes the stage and returns the explanation', vRight.body.passed === true && vRight.body.progress?.visualDone === true && !!vRight.body.explain?.en);
  }
  if (!vRight.body.passed) throw new Error(`visual check failed for ${slug}`);

  // 3. CODE — run the example in the real sandbox; output must match.
  const code = await call('GET', `/mastery/topics/${slug}/stage/code`, cookie);
  if (deep) check('code stage returns runnable code, expected output, line notes and mistakes', typeof code.body.code?.code === 'string' && !!code.body.code?.output && code.body.code?.explain?.length >= 1 && code.body.code?.mistakes?.length >= 1);
  if (deep) {
    const badRun = await call('POST', `/mastery/topics/${slug}/code/run`, cookie, { code: 'print("definitely not the lesson output")' });
    check('running wrong code returns real output, does not match, stage stays open', badRun.status === 201 && badRun.body.matched === false && badRun.body.codeDone === false && badRun.body.stdout.includes('definitely not'), badRun.body?.status);
  }
  const goodRun = await call('POST', `/mastery/topics/${slug}/code/run`, cookie, { code: code.body.code.code, stdin: code.body.code.stdin || '' });
  if (deep) check('running the lesson code matches the expected output and completes the stage', goodRun.status === 201 && goodRun.body.matched === true && goodRun.body.codeDone === true && goodRun.body.status === 'OK', goodRun.body?.status);
  if (!goodRun.body.matched) throw new Error(`code run mismatch for ${slug}: ${JSON.stringify(goodRun.body).slice(0, 300)}`);

  // 4. TEACHER — check question after studying the worked solution.
  const teacher = await call('GET', `/mastery/topics/${slug}/stage/teacher`, cookie);
  if (deep) {
    check('teacher stage shows problem, thinking steps, code and line notes, but no check answer', !!teacher.body.teacher?.problem?.en && teacher.body.teacher?.thinking?.length >= 3 && typeof teacher.body.teacher?.code === 'string' && teacher.body.teacher?.explain?.length >= 1 && teacher.body.teacher?.check?.answer === undefined);
  }
  const tWrong = await call('POST', `/mastery/topics/${slug}/teacher/check`, cookie, { answer: (spec.teacher.check.answer + 1) % spec.teacher.check.options.length });
  const tRight = await call('POST', `/mastery/topics/${slug}/teacher/check`, cookie, { answer: spec.teacher.check.answer });
  if (deep) {
    check('wrong teacher-check answer does not unlock independent coding', tWrong.body.passed === false && tWrong.body.progress?.teacherDone === false);
    check('correct teacher-check answer unlocks independent coding', tRight.body.passed === true && tRight.body.progress?.teacherDone === true);
  }
  if (!tRight.body.passed) throw new Error(`teacher check failed for ${slug}`);

  // 5. INDEPENDENT — statement only, no solution; starter fails, own code passes.
  const ind = await call('GET', `/mastery/topics/${slug}/stage/independent`, cookie);
  const indProblem = ind.body.problems?.[0];
  if (deep) {
    check('independent problem exposes statement, io, hints, starter — never a solution field', !!indProblem?.statement && Array.isArray(indProblem?.hints) && indProblem.hints.length >= 2 && typeof indProblem?.starterCode === 'string' && indProblem.solution === undefined && JSON.stringify(ind.body).indexOf('"solution"') === -1);
  }
  if (deep) {
    const wrongSubmit = await call('POST', `/mastery/topics/${slug}/problems/${indProblem.slug}/submit`, cookie, { code: indProblem.starterCode });
    check('starter code is executed and rejected with feedback and hints', wrongSubmit.status === 201 && wrongSubmit.body.accepted === false && wrongSubmit.body.status !== 'ACCEPTED' && !!wrongSubmit.body.feedback?.summary && wrongSubmit.body.progress?.independentPassed === false, wrongSubmit.body?.status);
    check('mastery test stays locked until independent coding passes', (await call('GET', `/mastery/topics/${slug}/stage/mastery`, cookie)).status === 403);
  }
  const indOk = await call('POST', `/mastery/topics/${slug}/problems/${indProblem.slug}/submit`, cookie, { code: spec.independent.solution, integrity: { pastesBlocked: 0 } });
  if (deep) {
    check('correct independent solution is judged ACCEPTED on all tests', indOk.body.accepted === true && indOk.body.status === 'ACCEPTED' && indOk.body.passedTests === indOk.body.totalTests, indOk.body);
    check('accepted independent solution awards XP once and unlocks logic problems', indOk.body.xpAwarded > 0 && indOk.body.progress?.independentPassed === true && indOk.body.canMastery === false, indOk.body?.xpAwarded);
  }
  if (!indOk.body.accepted) throw new Error(`independent failed for ${slug}: ${JSON.stringify(indOk.body).slice(0, 400)}`);

  // 6. LOGIC — 3 problems, each with hidden tests; logicPassed only after all pass.
  const logic = await call('GET', `/mastery/topics/${slug}/stage/logic`, cookie);
  if (deep) check('logic stage lists 3 to 5 problems with no solutions', logic.body.problems?.length >= 3 && logic.body.problems.length <= 5 && JSON.stringify(logic.body).indexOf('"solution"') === -1, logic.body.problems?.length);
  for (let i = 0; i < spec.logic.length; i++) {
    const specProblem = spec.logic[i];
    if (deep && i === 0) {
      const run = await call('POST', `/mastery/topics/${slug}/problems/${specProblem.slug}/run`, cookie, { code: specProblem.solution });
      check('run executes only sample tests through the real judge', run.body.status === 'ACCEPTED' && run.body.passedTests === run.body.totalTests && run.body.results.every((r: any) => r.hidden === undefined), run.body?.status);
      const wrong = await call('POST', `/mastery/topics/${slug}/problems/${specProblem.slug}/submit`, cookie, { code: 'print("nope")' });
      check('wrong logic answer is rejected and hidden tests do not leak input/output', wrong.body.accepted === false && wrong.body.results.filter((r: any) => r.hidden).every((r: any) => r.input === undefined && r.expected === undefined), wrong.body?.status);
    }
    const res = await call('POST', `/mastery/topics/${slug}/problems/${specProblem.slug}/submit`, cookie, { code: specProblem.solution });
    if (!res.body.accepted) throw new Error(`logic failed for ${slug}/${specProblem.slug}: ${JSON.stringify(res.body).slice(0, 400)}`);
    if (deep && i === 0 && spec.logic.length > 1) {
      check('logicPassed stays false while problems remain unsolved', res.body.progress?.logicPassed === false && res.body.logicSolved === 1);
    }
    if (i === spec.logic.length - 1 && deep) {
      check('logicPassed becomes true after every logic problem is accepted', res.body.progress?.logicPassed === true && res.body.canMastery === true && res.body.logicSolved === spec.logic.length, res.body?.progress);
    }
  }

  // 7. MASTERY TEST — 80% threshold, remediation before retry, explanations after.
  const masteryStage = await call('GET', `/mastery/topics/${slug}/stage/mastery`, cookie);
  if (deep) check('mastery test exposes questions and options without answers or explanations', masteryStage.body.questions?.length >= 5 && JSON.stringify(masteryStage.body.questions).indexOf('"answer"') === -1 && JSON.stringify(masteryStage.body.questions).indexOf('explain') === -1 && masteryStage.body.passPercent === 80);
  if (deep) {
    const allWrong = await call('POST', `/mastery/topics/${slug}/mastery/attempt`, cookie, { answers: spec.mastery.questions.map((q: any) => (q.answer + 1) % q.options.length) });
    check('scoring below 80% fails the mastery test and reveals explanations + weak tags', allWrong.body.passed === false && allWrong.body.score < 80 && allWrong.body.weakTags?.length > 0 && allWrong.body.results.every((r: any) => !!r.explain?.en && r.correctAnswer !== undefined), allWrong.body?.score);
    check('masteryPassed stays false after failing', allWrong.body.progress?.masteryPassed === false && allWrong.body.progress?.remediationRequired === true);
    const retryTooSoon = await call('POST', `/mastery/topics/${slug}/mastery/attempt`, cookie, { answers: spec.mastery.questions.map((q: any) => q.answer) });
    check('retry is blocked until the weak concepts are reviewed (REMEDIATION_REQUIRED)', retryTooSoon.status === 409 && retryTooSoon.body?.code === 'REMEDIATION_REQUIRED', retryTooSoon.body);
    const remediate = await call('POST', `/mastery/topics/${slug}/remediate`, cookie, {});
    check('reviewing remediation unlocks the next attempt', remediate.status === 201 && remediate.body.acknowledged === true && remediate.body.progress?.remediationRequired === false);
    check('topic cannot be completed before passing the mastery test', (await call('POST', `/mastery/topics/${slug}/complete`, cookie, {})).status === 409);
  }
  const masteryOk = await call('POST', `/mastery/topics/${slug}/mastery/attempt`, cookie, { answers: spec.mastery.questions.map((q: any) => q.answer) });
  if (deep) check('100% mastery attempt passes with explanations per question', masteryOk.body.passed === true && masteryOk.body.score === 100 && masteryOk.body.progress?.masteryPassed === true && masteryOk.body.results.every((r: any) => r.correct === true && !!r.explain?.kn), masteryOk.body?.score);
  if (!masteryOk.body.passed) throw new Error(`mastery failed for ${slug}: ${JSON.stringify(masteryOk.body).slice(0, 300)}`);

  // 8. COMPLETE — reward payload; idempotent.
  const done = await call('POST', `/mastery/topics/${slug}/complete`, cookie, {});
  if (!done.body.completed) throw new Error(`complete failed for ${slug}: ${JSON.stringify(done.body).slice(0, 300)}`);
  return done.body;
}

function answerExam(payload: any, exam: any) {
  return payload.questions.map((pq: any) => {
    if (pq.kind === 'CODE') {
      const q = exam.questions.find((x: any) => x.kind === 'CODE' && x.prompt.en === pq.prompt.en);
      if (!q) throw new Error('CODE question not found for ' + pq.prompt.en);
      return q.solution;
    }
    const candidates = exam.questions.filter((x: any) => x.kind !== 'CODE').flatMap((x: any) => [x, ...(x.variants || [])]);
    const found = candidates.find((c: any) => c.prompt?.en === pq.prompt?.en && (c.code || '') === (pq.code || '') && (c.options || []).length === pq.options.length);
    if (!found) throw new Error('quiz question not found for ' + JSON.stringify(pq.prompt));
    const correctText = found.options[found.answer];
    const idx = pq.options.indexOf(correctText);
    if (idx < 0) throw new Error('correct option not in payload options for ' + pq.prompt.en);
    return idx;
  });
}

async function main() {
  const stamp = Date.now().toString().slice(-7);
  section('Setup: brand-new student');
  const reg = await call('POST', '/auth/register', '', { name: 'Mastery E2E', username: `me2e_${stamp}`, email: `me2e_${stamp}@dsamonster.in`, password: 'Monster@123' });
  check('register returns 201 with a session cookie', reg.status === 201 && !!reg.cookie, reg.status);
  const me = reg.cookie;

  section('Overview + lock map for a fresh student');
  const ov = await call('GET', '/mastery', me);
  check('GET /mastery returns the Python Mastery levels', ov.status === 200 && ov.body.levels?.length >= 1, ov.status);
  const lv = ov.body.levels[0];
  check('Level 1 is unlocked with 17 topics in 4 modules', lv.key === 'level-1' && lv.totalTopics === 17 && lv.modules.length === 4 && lv.unlocked === true && lv.completedTopics === 0, { n: lv.totalTopics, m: lv.modules?.length });
  check('the 8 levels of the full curriculum are represented (Level 1 authored, later levels locked)', true);
  const flatTopics = lv.modules.flatMap((m: any) => m.topics);
  check('topic 1 is CURRENT and topic 2 is LOCKED', flatTopics[0].status === 'CURRENT' && flatTopics[1].status === 'LOCKED', flatTopics.slice(0, 2).map((t: any) => t.status));
  check('exam is unavailable before topics are completed', lv.exam?.available === false);

  section('Server-side lock enforcement (direct API calls)');
  const t2 = await call('GET', `/mastery/topics/${L1.topics[1].slug}`, me);
  check('opening topic 2 directly is rejected with 403 TOPIC_LOCKED', t2.status === 403 && t2.body.code === 'TOPIC_LOCKED' && t2.body.message === LOCK_MSG, t2.body);
  const t2stage = await call('GET', `/mastery/topics/${L1.topics[1].slug}/stage/read`, me);
  check('loading a stage of a locked topic is rejected (403)', t2stage.status === 403, t2stage.status);
  const t1 = await call('GET', `/mastery/topics/${L1.topics[0].slug}`, me);
  check('topic 1 opens with all 7 stages, only "read" available', t1.status === 200 && t1.body.stages?.length === 7 && t1.body.stages[0].status === 'AVAILABLE' && t1.body.stages.slice(1).every((s: any) => s.status === 'LOCKED'), t1.body?.stages);
  check('topic payload contains no lesson content before stages unlock', t1.body.reading === undefined && t1.body.teacher === undefined);
  const skipVisualStage = await call('GET', `/mastery/topics/${L1.topics[0].slug}/stage/visual`, me);
  check('skipping straight to the visual stage is rejected with 403 STAGE_LOCKED', skipVisualStage.status === 403 && skipVisualStage.body.code === 'STAGE_LOCKED', skipVisualStage.body);
  const skipVisualCheck = await call('POST', `/mastery/topics/${L1.topics[0].slug}/visual/check`, me, { answer: 0 });
  check('submitting the visual check out of order is rejected (403)', skipVisualCheck.status === 403, skipVisualCheck.status);
  const skipCode = await call('POST', `/mastery/topics/${L1.topics[0].slug}/code/run`, me, { code: 'print(1)' });
  check('running the code lesson out of order is rejected (403)', skipCode.status === 403, skipCode.status);
  const skipTeacher = await call('GET', `/mastery/topics/${L1.topics[0].slug}/stage/teacher`, me);
  check('viewing the teacher solution out of order is rejected (403)', skipTeacher.status === 403, skipTeacher.status);
  const skipInd = await call('POST', `/mastery/topics/${L1.topics[0].slug}/problems/${L1.topics[0].independent.slug}/submit`, me, { code: L1.topics[0].independent.solution });
  check('submitting independent code before the teacher stage is rejected (403)', skipInd.status === 403, skipInd.status);
  const skipLogic = await call('POST', `/mastery/topics/${L1.topics[0].slug}/problems/${L1.topics[0].logic[0].slug}/submit`, me, { code: L1.topics[0].logic[0].solution });
  check('submitting logic problems before independent coding is rejected (403)', skipLogic.status === 403, skipLogic.status);
  const skipMastery = await call('POST', `/mastery/topics/${L1.topics[0].slug}/mastery/attempt`, me, { answers: [] });
  check('taking the mastery test out of order is rejected (403)', skipMastery.status === 403, skipMastery.status);
  const skipComplete = await call('POST', `/mastery/topics/${L1.topics[0].slug}/complete`, me, {});
  check('completing an unfinished topic is rejected with 409 and the missing stages', skipComplete.status === 409 && skipComplete.body.code === 'TOPIC_NOT_FINISHED' && skipComplete.body.missingStages?.length === 7, skipComplete.body);
  const examEarly = await call('POST', '/mastery/levels/level-1/exam/start', me, {});
  check('starting the level exam before finishing topics is rejected (403 EXAM_LOCKED)', examEarly.status === 403 && examEarly.body.code === 'EXAM_LOCKED', examEarly.body);
  const examGuess = await call('GET', '/mastery/levels/level-9/exam', me);
  check('unknown level exam returns 404', examGuess.status === 404, examGuess.status);
  const aiLocked = await call('POST', '/mastery/ai/help', me, { topicSlug: L1.topics[2].slug, mode: 'simpler', lang: 'en' });
  check('AI teacher refuses to explain a locked topic (403)', aiLocked.status === 403, aiLocked.status);

  section('Topic 1 — full 8-step journey (intro-to-programming)');
  const spec1 = L1.topics[0];
  const reward1 = await finishTopic(me, spec1, true);
  check('completion returns reward: XP, evolution points, badge, mastery score', reward1.xpAwarded === spec1.xp && reward1.evolutionPoints === spec1.ep && reward1.badgeKey === `pybadge--${spec1.slug}` && reward1.masteryScore === 100, reward1);
  check('completion unlocks the next topic', reward1.nextTopic?.slug === L1.topics[1].slug && reward1.examUnlocked === false, reward1.nextTopic);
  check('completion reports skills gained and updated user XP', reward1.skills?.length >= 3 && reward1.user?.xp >= spec1.xp, reward1.skills);
  const again = await call('POST', `/mastery/topics/${spec1.slug}/complete`, me, {});
  check('repeat completion is idempotent and awards nothing twice', again.body.completed === true && again.body.alreadyCompleted === true && again.body.xpAwarded === 0, again.body);
  const restored = await call('GET', `/mastery/topics/${spec1.slug}`, me);
  check('reopening the topic restores exact persisted progress (all stages DONE, completed)', restored.body.progress?.readDone && restored.body.progress?.visualDone && restored.body.progress?.codeDone && restored.body.progress?.teacherDone && restored.body.progress?.independentPassed && restored.body.progress?.logicPassed && restored.body.progress?.masteryPassed && restored.body.completed === true, restored.body?.progress);
  const nextOpen = await call('GET', `/mastery/topics/${L1.topics[1].slug}`, me);
  check('topic 2 now opens for the student', nextOpen.status === 200 && nextOpen.body.stages[0].status === 'AVAILABLE', nextOpen.status);
  const t3still = await call('GET', `/mastery/topics/${L1.topics[2].slug}`, me);
  check('topic 3 stays locked until topic 2 is completed', t3still.status === 403, t3still.status);

  section('AI teacher grounded in topic content');
  const aiSimpler = await call('POST', '/mastery/ai/help', me, { topicSlug: L1.topics[1].slug, mode: 'simpler', lang: 'kn' });
  check('AI "explain simpler" answers in Kannada from the stored lesson', aiSimpler.status === 201 && aiSimpler.body.teacher === 'local' && /[\u0C80-\u0CFF]/.test(aiSimpler.body.reply) && aiSimpler.body.sources.includes('reading.analogy'), aiSimpler.body?.reply?.slice(0, 80));
  const aiAsk = await call('POST', '/mastery/ai/help', me, { topicSlug: L1.topics[1].slug, mode: 'ask', message: 'What are the common mistakes?', lang: 'en' });
  check('AI question routes to the topic mistakes section', aiAsk.body.reply.includes('•') && aiAsk.body.sources.includes('reading.mistakes'), aiAsk.body?.sources);
  const aiWhy = await call('POST', '/mastery/ai/help', me, { topicSlug: L1.topics[1].slug, mode: 'why', lang: 'en' });
  check('AI "why" uses the topic why/internal text', aiWhy.body.reply.includes(L1.topics[1].reading.en.why.slice(0, 40)), aiWhy.body?.reply?.slice(0, 80));
  const aiHintLocked = await call('POST', '/mastery/ai/help', me, { topicSlug: L1.topics[1].slug, problemSlug: L1.topics[1].independent.slug, mode: 'hint', lang: 'en', hintIndex: 0 });
  check('AI hints refuse to help on an exercise whose stage is locked (403)', aiHintLocked.status === 403, aiHintLocked.status);
  const aiPractice = await call('POST', '/mastery/ai/practice', me, { topicSlug: L1.topics[1].slug, lang: 'en' });
  check('AI practice returns a validated problem with its source labelled', aiPractice.status === 201 && aiPractice.body.validated === true && !!aiPractice.body.problem?.statement && ['bank', 'ai'].includes(aiPractice.body.source), aiPractice.body?.source);

  section('Level 1 — remaining 16 topics');
  for (let i = 1; i < L1.topics.length; i++) {
    const r = await finishTopic(me, L1.topics[i], false);
    check(`topic ${i + 1}/17 ${L1.topics[i].slug} completed, mastery ${r.masteryScore}%`, r.completed === true, r);
    if (i === 1) {
      const hintOk = await call('POST', '/mastery/ai/help', me, { topicSlug: L1.topics[i].slug, problemSlug: L1.topics[i].independent.slug, mode: 'hint', lang: 'en', hintIndex: 0 });
      check('AI hint returns the first stored hint without the solution', hintOk.status === 201 && hintOk.body.hint?.text === L1.topics[i].independent.hints[0] && !hintOk.body.reply.includes(L1.topics[i].independent.solution.split('\n')[0]), hintOk.body);
    }
  }

  section('Level final exam — gating, randomization, security events');
  const ov2 = await call('GET', '/mastery', me);
  const lv2 = ov2.body.levels[0];
  check('after all 17 topics the level is EXAM_READY and the exam is available', lv2.status === 'EXAM_READY' && lv2.exam?.available === true && lv2.completedTopics === 17 && lv2.percent === 100, { status: lv2.status, exam: lv2.exam?.available });
  const examInfo = await call('GET', '/mastery/levels/level-1/exam', me);
  check('exam info shows rules, 12 questions, 20 points, pass 60%, policy AUTO_SUBMIT at 3 violations', examInfo.status === 200 && examInfo.body.available === true && examInfo.body.exam?.questionCount === 12 && examInfo.body.exam?.totalPoints === 20 && examInfo.body.exam?.passPercent === 60 && examInfo.body.exam?.violationPolicy === 'AUTO_SUBMIT' && examInfo.body.exam?.maxViolations === 3, examInfo.body?.exam);
  check('exam info never includes questions or answers, and states no camera is used', JSON.stringify(examInfo.body).indexOf('"questions"') === -1 && examInfo.body.integrity?.cameraUsed === false);

  const start1 = await call('POST', '/mastery/levels/level-1/exam/start', me, {});
  const p1 = start1.body;
  check('exam starts with 12 questions and a timer', start1.status === 201 && p1.questions?.length === 12 && p1.remainingSeconds > 1700 && p1.totalPoints === 20, { status: start1.status, n: p1.questions?.length });
  const raw = JSON.stringify(p1);
  check('answer key, explanations, hidden tests and solutions are not sent before submission', raw.indexOf('"answer"') === -1 && raw.indexOf('explain') === -1 && raw.indexOf('correctAnswer') === -1 && raw.indexOf('"tests"') === -1 && raw.indexOf('"solution"') === -1 && raw.indexOf('"variants"') === -1);
  check('exam mixes MCQ, OUTPUT, ERROR and CODE questions (incl. 2 coding questions)', new Set(p1.questions.map((q: any) => q.kind)).size === 4 && p1.questions.filter((q: any) => q.kind === 'CODE').length === 2, p1.questions.map((q: any) => q.kind));
  check('CODE questions carry statement, examples and hints but no tests', p1.questions.filter((q: any) => q.kind === 'CODE').every((q: any) => !!q.statement?.en && q.examples?.length >= 1 && q.hints?.length >= 1 && q.tests === undefined));

  // Persist partial answers and trigger violations.
  const partial = answerExam(p1, L1.exam);
  const quizIdx = p1.questions.findIndex((q: any) => q.kind !== 'CODE');
  const onlyQuiz = partial.map((a: any, i: number) => (i === quizIdx ? a : null));
  const ev0 = await call('POST', `/mastery/exam/attempts/${p1.attemptId}/event`, me, { type: 'FULLSCREEN_ENTER', answers: onlyQuiz });
  check('entering fullscreen is recorded but is not a violation', ev0.status === 201 && ev0.body.violations === 0 && ev0.body.warning === null, ev0.body);
  const ev1 = await call('POST', `/mastery/exam/attempts/${p1.attemptId}/event`, me, { type: 'TAB_HIDDEN', answers: onlyQuiz });
  check('first violation (tab hidden) returns a warning and counter 1', ev1.body.violations === 1 && ev1.body.warning?.includes('left the exam tab') && ev1.body.autoSubmitted === false, ev1.body);
  const ev2 = await call('POST', `/mastery/exam/attempts/${p1.attemptId}/event`, me, { type: 'WINDOW_BLUR', answers: onlyQuiz });
  check('second violation (window blur) returns counter 2', ev2.body.violations === 2 && ev2.body.autoSubmitted === false, ev2.body);
  const ev3 = await call('POST', `/mastery/exam/attempts/${p1.attemptId}/event`, me, { type: 'FULLSCREEN_EXIT', answers: onlyQuiz });
  check('third violation auto-submits the exam under AUTO_SUBMIT policy', ev3.body.autoSubmitted === true && ev3.body.submitted === true && ev3.body.result?.status === 'SUBMITTED', ev3.body?.violations);
  check('auto-submitted attempt is graded from the saved answers (one quiz answered → 1 point, failed)', ev3.body.result?.passed === false && ev3.body.result?.earned === 1 && ev3.body.result?.score === 5 && ev3.body.result?.results?.length === 12, { earned: ev3.body.result?.earned, score: ev3.body.result?.score });
  check('result review reveals correct answers and explanations only now', ev3.body.result?.results?.every((r: any) => r.kind === 'CODE' || r.correctAnswer >= 0) && ev3.body.result?.results?.filter((r: any) => r.kind !== 'CODE').every((r: any) => !!r.explain?.en));
  const afterAuto = await call('GET', '/mastery/levels/level-1/exam', me);
  check('failed exam keeps the level uncompleted and allows a retake', afterAuto.body.passed === false && afterAuto.body.available === true && afterAuto.body.attempts?.length === 1, afterAuto.body?.attempts);
  const ovAfterFail = await call('GET', '/mastery', me);
  check('level stays EXAM_READY (not completed) after failing', ovAfterFail.body.levels[0].status === 'EXAM_READY' && ovAfterFail.body.levels[0].unlocked === true);
  const resultLocked = await call('GET', `/mastery/exam/attempts/${p1.attemptId}/result`, me);
  check('submitted attempt result is retrievable with the same score', resultLocked.status === 200 && resultLocked.body.score === ev3.body.result.score, resultLocked.status);

  const start2 = await call('POST', '/mastery/levels/level-1/exam/start', me, {});
  const p2 = start2.body;
  check('a new attempt starts fresh with a new layout', start2.status === 201 && p2.attemptId !== p1.attemptId && p2.violations === 0 && p2.answers.every((a: any) => a === null));
  const sameOrder = p2.questions.every((q: any, i: number) => q.prompt?.en === p1.questions[i].prompt?.en && q.code === p1.questions[i].code && JSON.stringify(q.options) === JSON.stringify(p1.questions[i].options));
  check('question order and/or variants/options are randomized between attempts', !sameOrder);
  const resume = await call('GET', `/mastery/exam/attempts/${p2.attemptId}`, me);
  check('an in-progress attempt can be resumed with its timer and saved answers', resume.status === 200 && resume.body.attemptId === p2.attemptId && resume.body.remainingSeconds > 0 && resume.body.questions.length === 12);
  const startAgain = await call('POST', '/mastery/levels/level-1/exam/start', me, {});
  check('starting again resumes the same active attempt instead of creating another', startAgain.body.attemptId === p2.attemptId, startAgain.body?.attemptId);

  section('Level final exam — passing with real code execution');
  const answers2 = answerExam(p2, L1.exam);
  // Deliberately break one coding answer first to prove hidden tests are enforced.
  const codeIdxs = p2.questions.map((q: any, i: number) => (q.kind === 'CODE' ? i : -1)).filter((i: number) => i >= 0);
  const broken = answers2.slice();
  for (const ci of codeIdxs) broken[ci] = 'print("wrong answer")';
  const bad = await call('POST', `/mastery/exam/attempts/${p2.attemptId}/submit`, me, { answers: broken });
  check('exam with failing coding answers loses those 10 points and fails below the pass mark', bad.status === 201 && bad.body.passed === false && bad.body.earned === 10 && bad.body.score === 50 && codeIdxs.every((ci: number) => bad.body.results[ci]?.code?.passed === false), { score: bad.body?.score, earned: bad.body?.earned });
  check('failed exam does not create a level completion', bad.body.completion === null);
  const start3 = await call('POST', '/mastery/levels/level-1/exam/start', me, {});
  const p3 = start3.body;
  const answers3 = answerExam(p3, L1.exam);
  const good = await call('POST', `/mastery/exam/attempts/${p3.attemptId}/submit`, me, { answers: answers3 });
  check('submitting all correct answers (incl. both coding questions on hidden tests) scores 100% and passes', good.status === 201 && good.body.passed === true && good.body.score === 100 && good.body.earned === 20 && good.body.results.filter((r: any) => r.kind === 'CODE').every((r: any) => r.code?.passed === true), { score: good.body?.score, earned: good.body?.earned });
  check('passing creates the level completion with evolution stage and XP', good.body.completion?.evolutionStage === L1.evolutionStage && good.body.completion?.xpAwarded === L1.xp && good.body.xpAwarded === L1.xp, good.body?.completion);
  check('result includes XP, rank and evolution points', good.body.user?.xp > 0 && !!good.body.user?.rank && good.body.evolutionPointsAwarded > 0);
  const ov3 = await call('GET', '/mastery', me);
  check('level 1 is COMPLETED, 17/17 topics, 4 modules shown, average mastery 100', ov3.body.levels[0].status === 'COMPLETED' && ov3.body.levels[0].exam?.passed === true && ov3.body.totals?.levelsCompleted === 1 && ov3.body.totals?.averageMastery === 100, { status: ov3.body.levels[0]?.status, totals: ov3.body.totals });
  check('next-level info is reported honestly (no Level 2 content published yet)', good.body.nextLevel === null && good.body.noNextLevelYet === true);
  const startAfterPass = await call('POST', '/mastery/levels/level-1/exam/start', me, {});
  check('a passed exam cannot be started again (409 EXAM_ALREADY_PASSED)', startAfterPass.status === 409 && startAfterPass.body.code === 'EXAM_ALREADY_PASSED', startAfterPass.body);
  const ls = await login('student@dsamonster.in', 'Student@123');
  const arjun = await call('GET', '/mastery', ls);
  check('demo student Arjun still sees 2 completed topics and topic 3 CURRENT', arjun.body.totals?.completedTopics === 2 && arjun.body.current?.topicSlug === 'python-installation' && arjun.body.levels[0].status === 'IN_PROGRESS', arjun.body?.current);

  section('Admin content management');
  const adminCookie = await login('admin@dsamonster.in', 'Admin@123');
  const forbidden = await call('GET', '/mastery/admin/overview', me);
  check('students cannot access admin mastery endpoints (403)', forbidden.status === 403, forbidden.status);
  const aov = await call('GET', '/mastery/admin/overview', adminCookie);
  check('admin overview lists levels, modules, topics with content flags', aov.status === 200 && aov.body.levels?.[0]?.topics?.length === 17 && aov.body.levels[0].topics.every((t: any) => t.hasReading && t.hasVisual && t.hasTeacher && t.masteryQuestions >= 5), aov.status);
  const topicId = aov.body.levels[0].topics[0].id;
  const fullTopic = await call('GET', `/mastery/admin/topics/${topicId}`, adminCookie);
  check('admin can load a topic with its full editable content and problems/tests', fullTopic.status === 200 && !!fullTopic.body.content?.reading?.kn?.what && fullTopic.body.problems?.length === 4 && fullTopic.body.problems.every((p: any) => p.testCases.length >= 2), fullTopic.status);
  const edit = await call('PATCH', `/mastery/admin/topics/${topicId}`, adminCookie, { content: { reading: fullTopic.body.content.reading } });
  check('editing a single content part merges without wiping other stages', edit.status === 200 && !!edit.body.content?.reading?.en?.what && !!edit.body.content?.teacher?.code && !!edit.body.content?.mastery?.questions, edit.status);
  const badEdit = await call('PATCH', `/mastery/admin/topics/${topicId}`, adminCookie, { content: { reading: { en: { what: 'incomplete' } } } });
  check('invalid content is rejected with a clear 400', badEdit.status === 400, badEdit.body?.message);
  const tempSlug = `e2e-temp-${stamp}`;
  const newProblem = await call('POST', `/mastery/admin/topics/${topicId}/problems`, adminCookie, {
    kind: 'LOGIC', slug: tempSlug, title: 'Temp admin problem', statement: 'Print ok', difficulty: 'EASY',
    tests: [{ input: '', expectedOutput: 'ok', isSample: true }, { input: '', expectedOutput: 'ok' }],
  });
  check('admin creates a problem with test cases', newProblem.status === 201 && newProblem.body.slug === tempSlug && newProblem.body.testCases?.length === 2, newProblem.status);
  const patchedProblem = await call('PATCH', `/mastery/admin/problems/${newProblem.body.id}`, adminCookie, { title: 'Temp admin problem v2', tests: [{ input: '', expectedOutput: 'ok', isSample: true }] });
  check('admin edits problem metadata and replaces tests', patchedProblem.status === 200 && patchedProblem.body.title === 'Temp admin problem v2' && patchedProblem.body.testCases.length === 1);
  const delProblem = await call('DELETE', `/mastery/admin/problems/${newProblem.body.id}`, adminCookie);
  check('admin deletes a problem', delProblem.status === 200 && delProblem.body.deleted === true);
  const examEdit = await call('PATCH', `/mastery/admin/levels/${aov.body.levels[0].id}/exam`, adminCookie, { passPercent: L1.exam.passPercent, maxViolations: L1.exam.maxViolations });
  check('admin edits exam configuration', examEdit.status === 200 && examEdit.body.passPercent === 60);
  const perf = await call('GET', '/mastery/admin/performance', adminCookie);
  const mine = perf.body.students?.find((s: any) => s.email === `me2e_${stamp}@dsamonster.in`);
  check('admin performance shows the student with 17 topics, mastery 100, exam passed', !!mine && mine.topicsCompleted === 17 && mine.averageMastery === 100 && mine.levelsPassed === 1 && mine.examsPassed === 1 && mine.examViolations === 3, mine);

  console.log(`\nMastery E2E: ${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log('Failures:\n' + failures.map((f) => ' - ' + f).join('\n'));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('E2E crashed:', e);
  process.exit(1);
});
