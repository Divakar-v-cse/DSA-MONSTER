import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProblemsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, query: { difficulty?: string; world?: string; topic?: string; status?: string; search?: string }) {
    const where: any = { published: true };
    if (query.difficulty && ['EASY', 'MEDIUM', 'HARD'].includes(query.difficulty)) where.difficulty = query.difficulty;
    if (query.world) where.world = { slug: query.world };
    if (query.topic) where.topics = { has: query.topic };
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { topics: { has: query.search } },
        { slug: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [problems, worlds, allTopics, accepted, attempted, allSubs, mySubs] = await Promise.all([
      this.prisma.problem.findMany({
        where,
        orderBy: [{ world: { order: 'asc' } }, { order: 'asc' }],
        include: { world: { select: { title: true, slug: true, accent: true, order: true } }, _count: { select: { testCases: true, submissions: true } } },
      }),
      this.prisma.world.findMany({ where: { published: true }, orderBy: { order: 'asc' }, select: { slug: true, title: true, accent: true } }),
      this.prisma.problem.findMany({ where: { published: true }, select: { topics: true } }),
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED' }, distinct: ['problemId'], select: { problemId: true } }),
      this.prisma.submission.findMany({ where: { userId }, distinct: ['problemId'], select: { problemId: true } }),
      this.prisma.submission.groupBy({ by: ['problemId', 'status'], _count: { _all: true } }),
      this.prisma.submission.groupBy({ by: ['problemId'], where: { userId }, _count: { _all: true } }),
    ]);

    const solvedSet = new Set(accepted.map((s) => s.problemId));
    const attemptedSet = new Set(attempted.map((s) => s.problemId));
    const myCount = new Map(mySubs.map((s) => [s.problemId, s._count._all]));
    const statsMap = new Map<string, { total: number; accepted: number }>();
    for (const row of allSubs) {
      const cur = statsMap.get(row.problemId) || { total: 0, accepted: 0 };
      cur.total += row._count._all;
      if (row.status === 'ACCEPTED') cur.accepted += row._count._all;
      statsMap.set(row.problemId, cur);
    }
    const topics = Array.from(new Set(allTopics.flatMap((p) => p.topics))).sort();

    let items = problems.map((p) => {
      const st = statsMap.get(p.id) || { total: 0, accepted: 0 };
      const solved = solvedSet.has(p.id);
      return {
        id: p.id, slug: p.slug, title: p.title, titleKn: p.titleKn, difficulty: p.difficulty, topics: p.topics,
        xpReward: p.xpReward, isBoss: p.isBoss, isDaily: p.isDaily, world: p.world, testCount: p._count.testCases,
        totalSubmissions: st.total, acceptanceRate: st.total ? Math.round((st.accepted / st.total) * 100) : 0,
        solved, attempted: attemptedSet.has(p.id), mySubmissions: myCount.get(p.id) || 0, order: p.order,
      };
    });

    if (query.status === 'solved') items = items.filter((p) => p.solved);
    if (query.status === 'unsolved') items = items.filter((p) => !p.solved);
    if (query.status === 'attempted') items = items.filter((p) => p.attempted && !p.solved);

    const allForCounts = await this.prisma.problem.findMany({ where: { published: true }, select: { difficulty: true } });
    return {
      problems: items,
      filters: { worlds, topics },
      counts: {
        all: allForCounts.length,
        EASY: allForCounts.filter((p) => p.difficulty === 'EASY').length,
        MEDIUM: allForCounts.filter((p) => p.difficulty === 'MEDIUM').length,
        HARD: allForCounts.filter((p) => p.difficulty === 'HARD').length,
        solved: solvedSet.size,
      },
    };
  }

  async get(userId: string, slug: string) {
    const problem = await this.prisma.problem.findUnique({
      where: { slug },
      include: {
        world: { select: { title: true, slug: true, accent: true, accent2: true } },
        testCases: { where: { isSample: true }, orderBy: { order: 'asc' } },
        _count: { select: { testCases: true } },
      },
    });
    if (!problem || !problem.published) throw new NotFoundException('Problem not found');

    const [submissions, accepted, total, myAccepted, allSubs] = await Promise.all([
      this.prisma.submission.findMany({
        where: { userId, problemId: problem.id },
        orderBy: { createdAt: 'desc' },
        take: 15,
        select: { id: true, language: true, status: true, passedTests: true, totalTests: true, runtimeMs: true, memoryKb: true, createdAt: true, sourceCode: true },
      }),
      this.prisma.submission.count({ where: { problemId: problem.id, status: 'ACCEPTED' } }),
      this.prisma.submission.count({ where: { problemId: problem.id } }),
      this.prisma.submission.count({ where: { problemId: problem.id, userId, status: 'ACCEPTED' } }),
      this.prisma.submission.findMany({ where: { problemId: problem.id }, select: { userId: true, status: true } }),
    ]);
    const uniqueSolvers = new Set(allSubs.filter((s) => s.status === 'ACCEPTED').map((s) => s.userId)).size;

    return {
      problem: {
        id: problem.id, slug: problem.slug, title: problem.title, titleKn: problem.titleKn, difficulty: problem.difficulty,
        statement: problem.statement, inputFormat: problem.inputFormat, outputFormat: problem.outputFormat, constraints: problem.constraints,
        examples: problem.examples, hints: problem.hints, starterCode: problem.starterCode, topics: problem.topics,
        xpReward: problem.xpReward, isBoss: problem.isBoss, isDaily: problem.isDaily, world: problem.world,
        timeLimitMs: problem.timeLimitMs, memoryLimitMb: problem.memoryLimitMb, testCount: problem._count.testCases,
        sampleTests: problem.testCases.map((t) => ({ input: t.input, output: t.expectedOutput, explanation: t.explanation })),
        editorial: myAccepted > 0 ? problem.editorial : '',
      },
      submissions,
      stats: {
        acceptanceRate: total ? Math.round((accepted / total) * 100) : 0,
        totalSubmissions: total,
        uniqueSolvers,
        solved: myAccepted > 0,
      },
    };
  }
}
