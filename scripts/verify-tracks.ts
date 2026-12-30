import { spawnSync } from 'node:child_process';
import { TRACK_PROBLEMS, problemBySlug } from '../apps/api/prisma/data/track-problems';
import { TOPICS_CORE } from '../apps/api/prisma/data/track-curriculum-core';
import { TOPICS_DSA } from '../apps/api/prisma/data/track-curriculum-dsa';
import { LANGUAGES } from '../apps/api/prisma/data/track-curriculum-core';
import { starterFor } from '../apps/api/prisma/data/track-starters';
import { LANG_KEYS } from '../apps/api/prisma/data/track-problem-types';

const norm = (s: string) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/g, ''))
    .join('\n')
    .trim();

let passed = 0;
let failed = 0;
const issues: string[] = [];

for (const problem of TRACK_PROBLEMS) {
  const all = [...problem.examples.map((e, i) => ({ input: e.input, output: e.output, label: `example ${i + 1}` })), ...problem.tests.map((t, i) => ({ input: t.input, output: t.output, label: `test ${i + 1}` }))];
  for (const test of all) {
    const result = spawnSync('python', ['-I', '-c', problem.solution], { input: test.input + '\n', encoding: 'utf8', timeout: 10000 });
    if (result.error) {
      console.error(`ERROR ${problem.slug} ${test.label}: ${result.error.message}`);
      failed++;
      continue;
    }
    if (result.status !== 0) {
      console.error(`CRASH ${problem.slug} ${test.label}: ${result.stderr.slice(0, 300)}`);
      failed++;
      continue;
    }
    const actual = norm(result.stdout);
    const expected = norm(test.output);
    if (actual !== expected) {
      console.error(`MISMATCH ${problem.slug} ${test.label}\n  input:    ${JSON.stringify(test.input)}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`);
      failed++;
    } else {
      passed++;
    }
  }
}

const topics = [...TOPICS_CORE, ...TOPICS_DSA];
const bySlug = problemBySlug();
const referenced = new Set<string>();
for (const t of topics) {
  for (const slug of t.problems) {
    if (!bySlug.has(slug)) issues.push(`topic ${t.slug} references missing problem ${slug}`);
    referenced.add(slug);
  }
  if (t.problems.length < 2) issues.push(`topic ${t.slug} has fewer than 2 problems`);
  if (!t.concept?.en?.what || !t.concept?.kn?.what) issues.push(`topic ${t.slug} missing bilingual concept`);
  if (!t.visual?.steps?.length) issues.push(`topic ${t.slug} has no visual steps`);
  for (const lang of LANG_KEYS) {
    const starter = starterFor(lang, bySlug.get(t.problems[0])!.io);
    if (!starter || starter.length < 20) issues.push(`empty starter for ${lang}/${t.slug}`);
  }
}
for (const p of TRACK_PROBLEMS) {
  if (!referenced.has(p.slug)) issues.push(`problem ${p.slug} is not assigned to any topic`);
  if (p.tests.length < 2) issues.push(`problem ${p.slug} has fewer than 3 total tests (examples + hidden)`);
  if (p.hints.length < 2) issues.push(`problem ${p.slug} has fewer than 2 hints`);
  if (!p.statementKn) issues.push(`problem ${p.slug} missing Kannada statement`);
}

const orders = topics.map((t) => t.order).sort((a, b) => a - b);
for (let i = 0; i < orders.length; i++) {
  if (orders[i] !== i + 1) issues.push(`topic order gap at position ${i + 1}: found ${orders[i]}`);
  if (i > 0 && orders[i] === orders[i - 1]) issues.push(`duplicate topic order ${orders[i]}`);
}

console.log(`\nTrack reference tests: ${passed} passed, ${failed} failed`);
console.log(`Languages: ${LANGUAGES.length}, Topics: ${topics.length}, Problems: ${TRACK_PROBLEMS.length}`);
if (issues.length) console.log('Issues:\n' + issues.join('\n'));
if (failed || issues.length) process.exit(1);
