import { spawnSync } from 'node:child_process';
import { problemsSeed } from '../apps/api/prisma/data/problems';
import { referenceSolutions } from '../apps/api/prisma/data/solutions';
import { lessonsSeed } from '../apps/api/prisma/data/lessons';
import { worldsSeed } from '../apps/api/prisma/data/worlds';
import { bossesSeed } from '../apps/api/prisma/data/bosses';

const norm = (s: string) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/g, ''))
    .join('\n')
    .trim();

let failures = 0;
let passed = 0;

for (const problem of problemsSeed) {
  const code = referenceSolutions[problem.slug];
  if (!code) {
    console.error(`MISSING reference solution: ${problem.slug}`);
    failures++;
    continue;
  }
  for (const [index, test] of problem.tests.entries()) {
    const result = spawnSync('python', ['-c', code], {
      input: test.input + '\n',
      encoding: 'utf8',
      timeout: 8000,
    });
    if (result.error) {
      console.error(`ERROR ${problem.slug} test ${index + 1}: ${result.error.message}`);
      failures++;
      continue;
    }
    if (result.status !== 0) {
      console.error(`CRASH ${problem.slug} test ${index + 1}: ${result.stderr.slice(0, 300)}`);
      failures++;
      continue;
    }
    const actual = norm(result.stdout);
    const expected = norm(test.output);
    if (actual !== expected) {
      console.error(`MISMATCH ${problem.slug} test ${index + 1}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`);
      failures++;
    } else {
      passed++;
    }
  }
}

const worldIds = new Set(worldsSeed.map((w) => w.id));
const lessonIssues: string[] = [];
const seenLessonSlugs = new Set<string>();
for (const lesson of lessonsSeed) {
  if (!worldIds.has(lesson.world)) lessonIssues.push(`unknown world ${lesson.world} for ${lesson.slug}`);
  if (seenLessonSlugs.has(lesson.slug)) lessonIssues.push(`duplicate lesson slug ${lesson.slug}`);
  seenLessonSlugs.add(lesson.slug);
  if (!lesson.en.sections.length || !lesson.kn.sections.length) lessonIssues.push(`missing sections in ${lesson.slug}`);
  if (lesson.en.sections.length !== lesson.en.keyPoints.length - 0 && false) lessonIssues.push('noop');
  for (const lang of ['en', 'kn'] as const) {
    const q = lesson[lang].quiz;
    if (q.answer < 0 || q.answer >= q.options.length) lessonIssues.push(`bad quiz answer in ${lesson.slug}/${lang}`);
  }
}

const lessonCountByWorld = new Map<string, number>();
for (const l of lessonsSeed) lessonCountByWorld.set(l.world, (lessonCountByWorld.get(l.world) ?? 0) + 1);
for (const w of worldsSeed) {
  if ((lessonCountByWorld.get(w.id) ?? 0) !== 3) lessonIssues.push(`world ${w.id} has ${lessonCountByWorld.get(w.id) ?? 0} lessons`);
}

const problemIssues: string[] = [];
const seenProblemSlugs = new Set<string>();
for (const p of problemsSeed) {
  if (!worldIds.has(p.world)) problemIssues.push(`unknown world ${p.world} for ${p.slug}`);
  if (seenProblemSlugs.has(p.slug)) problemIssues.push(`duplicate problem slug ${p.slug}`);
  seenProblemSlugs.add(p.slug);
  if (!p.tests.some((t) => t.isSample)) problemIssues.push(`no sample tests in ${p.slug}`);
  if (p.tests.length < 4) problemIssues.push(`fewer than 4 tests in ${p.slug}`);
}
for (const b of bossesSeed) {
  const problem = problemsSeed.find((p) => p.slug === b.problemSlug);
  if (!problem) problemIssues.push(`boss ${b.worldId} references missing problem ${b.problemSlug}`);
  else if (problem.world !== b.worldId || !problem.isBoss) problemIssues.push(`boss mismatch for ${b.worldId}`);
}
for (const p of problemsSeed.filter((x) => x.isBoss)) {
  if (!bossesSeed.some((b) => b.problemSlug === p.slug)) problemIssues.push(`boss problem ${p.slug} has no boss metadata`);
}

console.log(`\nReference tests: ${passed} passed, ${failures} failed`);
console.log(`Worlds: ${worldsSeed.length}, Lessons: ${lessonsSeed.length}, Problems: ${problemsSeed.length}, Bosses: ${bossesSeed.length}`);
if (lessonIssues.length) console.log('Lesson issues:\n' + lessonIssues.join('\n'));
if (problemIssues.length) console.log('Problem issues:\n' + problemIssues.join('\n'));
if (failures || lessonIssues.length || problemIssues.length) process.exit(1);
