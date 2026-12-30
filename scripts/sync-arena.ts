/**
 * Incrementally syncs the Problem Solving Arena bank into the database WITHOUT deleting
 * submissions, user progress or any other data (unlike a full db:seed).
 *
 *   npx tsx scripts/sync-arena.ts
 */
import { PrismaClient } from '@prisma/client';
import { ARENA_PROBLEMS, arenaStarter } from '../apps/api/src/arena/arena-bank';
import { ARENA_META } from '../apps/api/src/arena/arena-meta';

const prisma = new PrismaClient();

async function main() {
  const starters = arenaStarter();
  let created = 0;
  let updated = 0;
  let tests = 0;
  for (let i = 0; i < ARENA_PROBLEMS.length; i++) {
    const p = ARENA_PROBLEMS[i];
    const meta = ARENA_META[p.slug];
    const id = `arena--${p.slug}`;
    const data = {
      slug: p.slug, title: p.title, titleKn: p.titleKn, level: p.level, difficulty: p.difficulty,
      tags: p.tags as any, statement: p.statement, constraints: p.constraints, examples: p.examples as any, hints: p.hints as any,
      starterCode: starters as any, order: i + 1, timeLimitMs: p.timeLimitMs ?? 3000, published: true,
      complexity: p.complexity ?? meta?.complexity ?? null, explanation: p.explanation ?? meta?.explanation ?? null, visualizer: meta?.visualizer ?? p.visualizer ?? null,
    };
    const existing = await prisma.arenaProblem.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (existing) {
      await prisma.arenaProblem.update({ where: { id: existing.id }, data });
      updated++;
    } else {
      await prisma.arenaProblem.create({ data: { id, ...data } });
      created++;
    }
    const problemId = existing?.id ?? id;
    await prisma.arenaTestCase.deleteMany({ where: { problemId } });
    const rows: any[] = [];
    p.examples.forEach((e, k) => rows.push({ id: `arenatc--${p.slug}--s${k}`, problemId, input: e.input, expectedOutput: e.output, isSample: true, order: k }));
    p.tests.forEach((t, k) => rows.push({ id: `arenatc--${p.slug}--h${k}`, problemId, input: t.input, expectedOutput: t.output, isSample: false, order: 100 + k }));
    await prisma.arenaTestCase.createMany({ data: rows });
    tests += rows.length;
  }
  const total = await prisma.arenaProblem.count();
  const submissions = await prisma.arenaSubmission.count();
  console.log(`arena sync: ${created} created, ${updated} updated, ${tests} test cases in bank, ${total} problems in DB, ${submissions} existing submissions preserved`);
  await prisma.$disconnect();
}
main().catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
