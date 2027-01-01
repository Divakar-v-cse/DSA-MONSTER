/**
 * Idempotently seed the G2 final examinations (definitions in apps/api/prisma/data/final-exams.ts).
 *   npx tsx scripts/seed-final-exams.ts
 * Safe to re-run: exams are upserted by slug, their questions are replaced only when the exam is
 * redefined. Never touches users, progress, Arena data or certificates.
 */
import { PrismaClient } from '@prisma/client';
import { FINAL_EXAMS } from '../apps/api/prisma/data/final-exams';
import { databaseUrl } from './db-utils';

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });

async function main() {
  let exams = 0;
  let questions = 0;
  for (const e of FINAL_EXAMS) {
    const data = {
      kind: e.kind,
      scope: e.scope,
      languageKey: e.languageKey ?? null,
      title: e.title,
      titleKn: e.titleKn,
      description: e.description,
      durationMin: e.durationMin,
      passPercent: e.passPercent,
      maxAttempts: e.maxAttempts,
      requiresTopicsOf: e.requiresTopicsOf ?? null,
      requiresCertsOf: e.requiresCertsOf ?? null,
      published: true,
    };
    const exam = await prisma.finalExam.upsert({ where: { slug: e.slug }, update: data, create: { slug: e.slug, ...data } });
    exams++;

    // validate content before writing
    for (const [i, q] of e.questions.entries()) {
      if (q.kind === 'MCQ') {
        if (!q.options || q.options.length < 2) throw new Error(`${e.slug} q${i}: MCQ needs options`);
        const idx = Number(q.answer);
        if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) throw new Error(`${e.slug} q${i}: MCQ answer index out of range`);
      } else if (q.kind === 'OUTPUT' || q.kind === 'DEBUG') {
        if (!q.answer) throw new Error(`${e.slug} q${i}: ${q.kind} needs an answer`);
      } else if (q.kind === 'CODING') {
        if (!q.arenaProblemSlug) throw new Error(`${e.slug} q${i}: CODING needs arenaProblemSlug`);
        const p = await prisma.arenaProblem.findUnique({ where: { slug: q.arenaProblemSlug }, select: { id: true, _count: { select: { tests: true } } } });
        if (!p || p._count.tests === 0) throw new Error(`${e.slug} q${i}: arena problem ${q.arenaProblemSlug} missing or has no tests`);
        q.points = q.points ?? 6;
        q.language = q.language ?? 'python';
      }
    }

    await prisma.finalExamQuestion.deleteMany({ where: { examId: exam.id } });
    for (const [i, q] of e.questions.entries()) {
      let arenaProblemId: string | null = null;
      if (q.kind === 'CODING' && q.arenaProblemSlug) {
        const p = await prisma.arenaProblem.findUnique({ where: { slug: q.arenaProblemSlug }, select: { id: true } });
        arenaProblemId = p!.id;
      }
      await prisma.finalExamQuestion.create({
        data: {
          id: `feq--${e.slug}--${i}`,
          examId: exam.id,
          order: i,
          kind: q.kind,
          prompt: q.prompt,
          promptKn: q.promptKn ?? null,
          options: q.options ?? undefined,
          answer: q.answer ?? null,
          explanation: q.explanation ?? null,
          points: q.points ?? (q.kind === 'MCQ' ? 1 : 2),
          language: q.language ?? null,
          arenaProblemId,
          starterCode: q.starterCode ?? null,
          timeLimitMs: null,
        },
      });
      questions++;
    }
  }
  console.log(`Seeded ${exams} final exams with ${questions} questions.`);
}

main()
  .catch((e) => { console.error('Seed failed:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
