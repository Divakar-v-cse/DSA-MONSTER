/**
 * Validates the whole Problem Solving Arena bank:
 *   - structural checks (unique slugs, >=4 test cases, >=3 hints, 5-language starters, tags, complexity, explanation)
 *   - executes every reference solution against all examples + hidden tests in the real sandbox
 *
 *   npx tsx scripts/verify-arena.ts
 */
import { ARENA_PROBLEMS, arenaStarter } from '../apps/api/src/arena/arena-bank';
import { ARENA_META } from '../apps/api/src/arena/arena-meta';
import { LocalSandboxProvider } from '../apps/api/src/judge/local-sandbox';

const provider = new LocalSandboxProvider();
const failures: string[] = [];
let passedCases = 0;
const slugSeen = new Set<string>();
const levels: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

async function main() {
  const starters = arenaStarter();
  for (const p of ARENA_PROBLEMS) {
    const tag = `arena/${p.slug}`;
    if (slugSeen.has(p.slug)) failures.push(`${tag}: duplicate slug`);
    slugSeen.add(p.slug);
    levels[p.level] = (levels[p.level] || 0) + 1;

    if (!p.title?.trim() || !p.statement?.trim() || !p.constraints?.trim()) failures.push(`${tag}: missing title/statement/constraints`);
    if (!Array.isArray(p.tags) || p.tags.length === 0) failures.push(`${tag}: missing tags`);
    if (!Array.isArray(p.examples) || p.examples.length < 1) failures.push(`${tag}: needs at least one example`);
    if (!Array.isArray(p.tests) || p.tests.length < 1) failures.push(`${tag}: needs hidden tests`);
    const cases = [...p.examples.map((e) => ({ input: e.input, expected: e.output })), ...p.tests.map((t) => ({ input: t.input, expected: t.output }))];
    if (cases.length < 4) failures.push(`${tag}: needs at least 4 test cases (has ${cases.length})`);
    if (!Array.isArray(p.hints) || p.hints.length < 3) failures.push(`${tag}: needs at least 3 progressive hints`);
    if (!['BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'].includes(p.difficulty)) failures.push(`${tag}: invalid difficulty`);
    const meta = ARENA_META[p.slug] ?? (p.visualizer ? { visualizer: p.visualizer, complexity: p.complexity, explanation: p.explanation } : undefined);
    if (!meta) failures.push(`${tag}: missing arena metadata (visualizer hint)`);
    if (!(p.complexity || meta?.complexity)) failures.push(`${tag}: missing complexity discussion`);
    if (!(p.explanation || meta?.explanation)) failures.push(`${tag}: missing learning explanation`);
    for (const lang of ['python', 'c', 'cpp', 'java', 'javascript']) if (!starters[lang]?.trim()) failures.push(`${tag}: missing ${lang} starter`);

    if (!provider.availability().python) {
      failures.push(`${tag}: python runtime unavailable`);
      continue;
    }
    const evaluation: any = await provider.evaluate(p.solution, 'python', cases, { timeLimitMs: 5000, memoryLimitMb: 256 });
    const bad = evaluation.results.filter((r: any) => r.status !== 'ACCEPTED');
    if (bad.length) {
      const first = bad[0];
      const i = evaluation.results.indexOf(first);
      failures.push(`${tag}: case ${i + 1} expected ${JSON.stringify(cases[i].expected).slice(0, 70)} got ${JSON.stringify((first.stdout || first.stderr || '').slice(0, 70))} (${first.status})`);
      console.log(`  FAIL  ${p.slug} · level ${p.level} · ${cases.length} cases`);
    } else {
      passedCases += cases.length;
      console.log(`  PASS  ${p.slug} · level ${p.level} · ${cases.length} cases`);
    }
  }

  const total = ARENA_PROBLEMS.length;
  console.log(`\nArena bank: ${total} problems (L1 ${levels[1]}, L2 ${levels[2]}, L3 ${levels[3]}, L4 ${levels[4]}, L5 ${levels[5]}) · ${passedCases} test cases passed · ${failures.length} failures`);
  if (failures.length) {
    console.log(failures.slice(0, 30).map((f) => ' - ' + f).join('\n'));
    process.exit(1);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
