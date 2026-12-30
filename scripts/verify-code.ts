import { LocalSandboxProvider, normalizeOutput } from '../apps/api/src/judge/local-sandbox';
import { CODE_LESSONS } from '../apps/api/prisma/data/track-code';
import { TOPICS_CORE } from '../apps/api/prisma/data/track-curriculum-core';
import { TOPICS_DSA } from '../apps/api/prisma/data/track-curriculum-dsa';
import { LANG_KEYS } from '../apps/api/prisma/data/track-problem-types';

const provider = new LocalSandboxProvider();
const topics = [...TOPICS_CORE, ...TOPICS_DSA];

async function main() {
  let passed = 0;
  let failed = 0;
  const issues: string[] = [];
  for (const topic of topics) {
    const lessons = CODE_LESSONS[topic.slug];
    if (!lessons) {
      issues.push(`missing code lessons for ${topic.slug}`);
      continue;
    }
    for (const lang of LANG_KEYS) {
      const lesson = lessons[lang];
      if (!lesson) {
        issues.push(`missing ${lang} code lesson for ${topic.slug}`);
        continue;
      }
      if (!lesson.explain?.length) issues.push(`no line explanations for ${topic.slug}/${lang}`);
      if (!lesson.execution?.length) issues.push(`no execution steps for ${topic.slug}/${lang}`);
      const evalResult = await provider.evaluate(lesson.code, lang, [{ input: lesson.stdin ?? '', expected: lesson.output }], { timeLimitMs: 10000, memoryLimitMb: 256 });
      const r = evalResult.results[0];
      const actual = normalizeOutput(r?.stdout ?? '');
      const expected = normalizeOutput(lesson.output);
      if (r?.status !== 'ACCEPTED') {
        failed++;
        console.error(`FAIL ${topic.slug}/${lang}: status=${r?.status} expected=${JSON.stringify(expected)} actual=${JSON.stringify(actual)}\n  stderr: ${(r?.stderr || evalResult.compileOutput || '').slice(0, 500)}`);
      } else {
        passed++;
      }
    }
    console.log(`checked ${topic.slug}`);
  }
  console.log(`\nCode examples: ${passed} passed, ${failed} failed`);
  if (issues.length) console.log('Issues:\n' + issues.join('\n'));
  if (failed || issues.length) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
