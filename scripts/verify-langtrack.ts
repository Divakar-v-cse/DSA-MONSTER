/**
 * Verifies the language-specific Learning Tracks curricula.
 *
 *   npx tsx scripts/verify-langtrack.ts [python|c|cpp|java|javascript ...]
 *
 * For every published topic of the requested languages it executes, in that language's real runtime:
 *   - the Stage-3 lesson code (must print exactly code.output)
 *   - the teacher's solved example (must print exactly teacher.expected)
 *   - every problem's reference solution against all examples and hidden tests
 * It also runs the seed's structural + cross-language guards (buildLangTrackSeed throws on violations).
 */
import { buildLangTrackSeed, assertLanguageCode } from '../apps/api/prisma/data/langtrack-seed';
import { LANG_TRACKS } from '../apps/api/prisma/data/langtrack/index';
import { LocalSandboxProvider, type LanguageKey } from '../apps/api/src/judge/local-sandbox';

const requested = process.argv.slice(2).filter((a) => ['python', 'c', 'cpp', 'java', 'javascript'].includes(a));
const langs: LanguageKey[] = (requested.length ? requested : ['python', 'c', 'cpp', 'java', 'javascript']) as LanguageKey[];

let passed = 0;
const failures: string[] = [];
const provider = new LocalSandboxProvider();
const availability = provider.availability();

async function run(source: string, lang: LanguageKey, tests: { input: string; expected: string }[], label: string) {
  if (!availability[lang]) {
    failures.push(`${label}: runtime ${lang} is not available on this machine`);
    console.log(`  SKIP  ${label} — ${lang} toolchain missing`);
    return;
  }
  const evaluation = await provider.evaluate(source, lang, tests, { timeLimitMs: 5000, memoryLimitMb: 256 });
  let ok = true;
  tests.forEach((t, i) => {
    const r = evaluation.results[i];
    if (!r || r.status !== 'ACCEPTED') {
      ok = false;
      const detail = r ? `status=${r.status} stderr=${(r.stderr || r.stdout || '').slice(0, 260).replace(/\s+/g, ' ')}` : 'no result';
      failures.push(`${label} [case ${i + 1}] input=${JSON.stringify(t.input).slice(0, 60)} expected=${JSON.stringify(t.expected).slice(0, 80)} → ${detail}`);
    }
  });
  if (evaluation.compileOutput && evaluation.compileOutput.trim() && !ok) {
    failures.push(`${label} compileOutput: ${evaluation.compileOutput.slice(0, 300).replace(/\s+/g, ' ')}`);
  }
  if (ok) passed += tests.length;
}

async function main() {
  // Structural + cross-language validation runs inside buildLangTrackSeed.
  let seed;
  try {
    seed = buildLangTrackSeed();
  } catch (e: any) {
    console.error('SEED VALIDATION FAILED:', e?.message || e);
    process.exit(1);
  }
  console.log(`Seed built: ${seed.topics.filter((t) => t.published).length} published topics, ${seed.topics.filter((t) => !t.published).length} coming-soon slots, ${seed.problems.length} problems, ${seed.tests.length} tests`);

  for (const lang of langs) {
    const track = LANG_TRACKS[lang];
    console.log(`\n=== ${lang.toUpperCase()} · ${track.modules.length} modules ===`);
    for (const m of track.modules) {
      const topics = track.topics.filter((t) => t.module === m.order);
      const authored = topics.filter((t) => t.status === 'PUBLISHED').length;
      console.log(`  M${m.order} ${m.title}: ${authored} authored / ${topics.length} planned`);
    }
    for (const t of track.topics) {
      if (t.status !== 'PUBLISHED') continue;
      const label = `${lang}/${t.slug}`;
      // Cross-language string guard on every executable field (belt and braces; seed already checks).
      for (const [what, code] of [
        ['code', t.code.code],
        ['teacher', t.teacher.code],
        ...t.problems.map((p, i) => [`problem ${i + 1}`, p.solution] as [string, string]),
        ...t.exercises.map((e, i) => [`exercise ${i + 1}`, e.answer] as [string, string]),
      ] as [string, string][]) {
        try {
          assertLanguageCode(lang, code, `${label}.${what}`);
        } catch (e: any) {
          failures.push(e.message);
        }
      }
      const before = failures.length;
      await run(t.code.code, lang, [{ input: t.code.stdin || '', expected: t.code.output }], `${label} · code lesson`);
      await run(t.teacher.code, lang, [{ input: t.teacher.stdin || '', expected: t.teacher.expected }], `${label} · teacher example`);
      for (const p of t.problems) {
        const cases = [...p.examples.map((e) => ({ input: e.input, expected: e.output })), ...p.tests.map((x) => ({ input: x.input, expected: x.output }))];
        await run(p.solution, lang, cases, `${label} · problem ${p.slug}`);
      }
      console.log(`  ${failures.length === before ? 'PASS' : 'FAIL'}  ${t.title} (${1 + 1 + t.problems.reduce((n, p) => n + p.examples.length + p.tests.length, 0)} executions)`);
    }
  }

  console.log(`\nLanguage track reference checks: ${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log(failures.slice(0, 40).map((f) => ' - ' + f).join('\n'));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
