import { spawnSync } from 'node:child_process';
import { MASTERY_LEVELS, masteryTopics } from '../apps/api/prisma/data/mastery-levels';

const norm = (s: string) =>
  s.replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/g, '')).join('\n').replace(/\n+$/g, '').trim();

function runPython(code: string, stdin: string): { ok: boolean; out: string; err: string } {
  const r = spawnSync('python', ['-I', '-X', 'utf8', '-c', code], { input: stdin, encoding: 'utf8', timeout: 10000 });
  return { ok: r.status === 0, out: norm(r.stdout || ''), err: (r.stderr || '').slice(0, 300) };
}

let passed = 0;
let failed = 0;
const issues: string[] = [];
const fail = (msg: string) => { failed++; console.error('FAIL ' + msg); };

const slugs = new Set<string>();
const topicSlugs = new Set<string>();
const quizOk = (label: string, q: { options: string[]; answer: number; prompt?: any; question?: any }) => {
  if (!Array.isArray(q.options) || q.options.length < 2) issues.push(`${label}: fewer than 2 options`);
  if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) issues.push(`${label}: answer index out of range`);
  if (q.options && new Set(q.options).size !== q.options.length) issues.push(`${label}: duplicate options`);
};

for (const level of MASTERY_LEVELS) {
  const levelTopicCount = level.topics.length;
  if (levelTopics(level) !== levelTopicCount) issues.push(`${level.key}: topics not sequential`);
  for (const t of level.topics) {
    if (topicSlugs.has(t.slug)) issues.push(`duplicate topic slug ${t.slug}`);
    topicSlugs.add(t.slug);
    const label = `${t.slug}`;
    for (const side of ['en', 'kn'] as const) {
      const r = t.reading[side];
      for (const f of ['what', 'why', 'how', 'when', 'real', 'internal', 'example', 'analogy'] as const) if (!r[f] || r[f].length < 10) issues.push(`${label}: reading.${side}.${f} missing`);
      if (!r.rules?.length || !r.mistakes?.length) issues.push(`${label}: reading.${side} rules/mistakes missing`);
    }
    if (t.visual.steps.length < 3) issues.push(`${label}: visual has fewer than 3 steps`);
    quizOk(`${label} visual.check`, t.visual.check);
    quizOk(`${label} teacher.check`, t.teacher.check);
    if (!t.code.syntax || !t.code.code || !t.code.output) issues.push(`${label}: code lesson incomplete`);
    if (t.code.explain.length < 2) issues.push(`${label}: code lesson needs line notes`);
    if (!t.code.debug?.en || !t.code.debug?.kn) issues.push(`${label}: code.debug missing`);
    if (!t.code.mistakes?.length) issues.push(`${label}: code.mistakes missing`);
    if (t.code.explain.some((n) => n.line < 1 || n.line > t.code.code.split('\n').length)) issues.push(`${label}: code note line out of range`);

    // Lesson code must print its declared output.
    const lesson = runPython(t.code.code, t.code.stdin ?? '');
    if (!lesson.ok) fail(`${label} lesson code crashed: ${lesson.err}`);
    else if (lesson.out !== norm(t.code.output)) fail(`${label} lesson output mismatch\n  expected ${JSON.stringify(norm(t.code.output))}\n  actual   ${JSON.stringify(lesson.out)}`);
    else passed++;

    // Teacher example must print its declared expected output.
    const teacher = runPython(t.teacher.code, t.teacher.stdin ?? '');
    if (!teacher.ok) fail(`${label} teacher code crashed: ${teacher.err}`);
    else if (teacher.out !== norm(t.teacher.expected)) fail(`${label} teacher output mismatch\n  expected ${JSON.stringify(norm(t.teacher.expected))}\n  actual   ${JSON.stringify(teacher.out)}`);
    else passed++;

    if (t.logic.length < 3 || t.logic.length > 5) issues.push(`${label}: needs 3-5 logic problems, has ${t.logic.length}`);
    if (t.mastery.questions.length < 5) issues.push(`${label}: mastery test needs at least 5 questions`);
    if (t.mastery.passPercent < 80) issues.push(`${label}: mastery pass percent below 80`);
    t.mastery.questions.forEach((q, i) => quizOk(`${label} mastery q${i + 1}`, q));

    const problems = [{ kind: 'INDEPENDENT', p: t.independent }, ...t.logic.map((p) => ({ kind: 'LOGIC', p }))];
    for (const { kind, p } of problems) {
      if (slugs.has(p.slug)) issues.push(`duplicate problem slug ${p.slug}`);
      slugs.add(p.slug);
      if (!p.statement || !p.statementKn) issues.push(`${p.slug}: missing bilingual statement`);
      if (p.hints.length < 2) issues.push(`${p.slug}: fewer than 2 hints`);
      if (!p.examples.length) issues.push(`${p.slug}: no examples`);
      if (p.tests.length < 1) issues.push(`${p.slug}: no tests`);
      const all = [...p.examples.map((e, i) => ({ input: e.input, output: e.output, label: `example ${i + 1}` })), ...p.tests.map((x, i) => ({ input: x.input, output: x.output, label: `test ${i + 1}` }))];
      for (const test of all) {
        const r = runPython(p.solution, test.input + '\n');
        if (!r.ok) { fail(`${p.slug} [${kind}] ${test.label} crashed: ${r.err}`); continue; }
        if (r.out !== norm(test.output)) {
          fail(`${p.slug} [${kind}] ${test.label}\n  input    ${JSON.stringify(test.input)}\n  expected ${JSON.stringify(norm(test.output))}\n  actual   ${JSON.stringify(r.out)}`);
        } else passed++;
      }
    }
  }

  // Exam checks
  const examIds = new Set<string>();
  let points = 0;
  for (const q of level.exam.questions) {
    if (examIds.has(q.id)) issues.push(`duplicate exam question id ${q.id}`);
    examIds.add(q.id);
    points += q.points;
    if (q.kind === 'CODE') {
      for (const test of q.tests) {
        const r = runPython(q.solution, test.input + '\n');
        if (!r.ok) fail(`${level.key} ${q.id} solution crashed: ${r.err}`);
        else if (r.out !== norm(test.expected)) fail(`${level.key} ${q.id} test mismatch\n  input ${JSON.stringify(test.input)}\n  expected ${JSON.stringify(norm(test.expected))}\n  actual ${JSON.stringify(r.out)}`);
        else passed++;
      }
    } else {
      quizOk(`${level.key} ${q.id}`, q);
      for (const v of q.variants ?? []) quizOk(`${level.key} ${q.id} variant`, v);
    }
  }
  const hasCode = level.exam.questions.some((q) => q.kind === 'CODE');
  const hasOutput = level.exam.questions.some((q) => q.kind === 'OUTPUT');
  const hasError = level.exam.questions.some((q) => q.kind === 'ERROR');
  const hasMcq = level.exam.questions.some((q) => q.kind === 'MCQ');
  console.log(`${level.key}: ${level.topics.length} topics, ${level.exam.questions.length} exam questions, ${points} points · code=${hasCode} output=${hasOutput} error=${hasError} mcq=${hasMcq}`);
}

function levelTopics(level: { topics: { order: number }[] }) {
  return level.topics.filter((t, i) => t.order === i + 1).length;
}

console.log(`\nLevels: ${MASTERY_LEVELS.length} · Topics: ${masteryTopics().length} · Problems: ${slugs.size}`);
console.log(`Mastery reference checks: ${passed} passed, ${failed} failed`);
if (issues.length) console.log('Issues:\n - ' + issues.join('\n - '));
if (failed || issues.length) process.exit(1);
