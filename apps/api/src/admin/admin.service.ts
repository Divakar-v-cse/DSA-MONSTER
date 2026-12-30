import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { dateKey, levelFromXp, rankFromLevel } from '../common/xp';
import { publicUser } from '../auth/auth.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Analytics ───────────────────────────────────────────────
  async overview() {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const since = new Date(Date.now() - 13 * 86400000);
    since.setUTCHours(0, 0, 0, 0);

    const [
      students, worlds, lessons, problems, testCases, submissions, accepted, activeToday, bosses,
      recentUsers, recentSubmissions, difficultyGroups, statusGroups, allUsers, newUsers, recentSubsForChart,
      popularGroups, progressRows, worldRows,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
      this.prisma.world.count(),
      this.prisma.lesson.count(),
      this.prisma.problem.count(),
      this.prisma.testCase.count(),
      this.prisma.submission.count(),
      this.prisma.submission.count({ where: { status: 'ACCEPTED' } }),
      this.prisma.user.count({ where: { role: 'STUDENT', lastActiveDate: { gte: start } } }),
      this.prisma.bossCompletion.count(),
      this.prisma.user.findMany({ where: { role: 'STUDENT' }, orderBy: { createdAt: 'desc' }, take: 6, select: { id: true, name: true, username: true, email: true, college: true, level: true, xp: true, createdAt: true, avatarConfig: true } }),
      this.prisma.submission.findMany({ orderBy: { createdAt: 'desc' }, take: 8, include: { user: { select: { name: true, username: true } }, problem: { select: { title: true, slug: true, difficulty: true } } } }),
      this.prisma.problem.groupBy({ by: ['difficulty'], _count: { _all: true } }),
      this.prisma.submission.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.user.findMany({ where: { role: 'STUDENT' }, select: { id: true, createdAt: true } }),
      this.prisma.user.findMany({ where: { role: 'STUDENT', createdAt: { gte: since } }, select: { createdAt: true } }),
      this.prisma.submission.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true, status: true } }),
      this.prisma.submission.groupBy({ by: ['problemId'], _count: { _all: true }, orderBy: { _count: { problemId: 'desc' } }, take: 5 }),
      this.prisma.progress.findMany({ where: { status: 'COMPLETED' }, select: { userId: true, lessonId: true } }),
      this.prisma.world.findMany({ select: { id: true, title: true, order: true, accent: true, lessons: { select: { id: true } } }, orderBy: { order: 'asc' } }),
    ]);

    const days: { date: string; label: string; signups: number; submissions: number; accepted: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = dateKey(d);
      days.push({
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        signups: newUsers.filter((u) => dateKey(u.createdAt) === key).length,
        submissions: recentSubsForChart.filter((s) => dateKey(s.createdAt) === key).length,
        accepted: recentSubsForChart.filter((s) => dateKey(s.createdAt) === key && s.status === 'ACCEPTED').length,
      });
    }

    const topIds = popularGroups.map((g) => g.problemId);
    const [topProblems, topAccepted, totalStudents] = await Promise.all([
      this.prisma.problem.findMany({ where: { id: { in: topIds } }, select: { id: true, slug: true, title: true, difficulty: true, xpReward: true } }),
      this.prisma.submission.groupBy({ by: ['problemId'], where: { problemId: { in: topIds }, status: 'ACCEPTED' }, _count: { _all: true } }),
      students || 1,
    ]);
    const accMap = new Map(topAccepted.map((a) => [a.problemId, a._count._all]));
    const popularProblems = popularGroups.map((g) => {
      const p = topProblems.find((x) => x.id === g.problemId);
      const total = g._count._all;
      const acc = accMap.get(g.problemId) || 0;
      return { slug: p?.slug || g.problemId, title: p?.title || 'Unknown', difficulty: p?.difficulty || 'EASY', submissions: total, acceptanceRate: total ? Math.round((acc / total) * 100) : 0 };
    });

    const userDone = new Map<string, Set<string>>();
    for (const row of progressRows) {
      const set = userDone.get(row.userId) || new Set<string>();
      set.add(row.lessonId);
      userDone.set(row.userId, set);
    }
    const worldCompletion = worldRows.map((w) => {
      const ids = w.lessons.map((l) => l.id);
      let completedLearners = 0;
      if (ids.length > 0) {
        for (const set of userDone.values()) if (ids.every((id) => set.has(id))) completedLearners++;
      }
      return { id: w.id, title: w.title, accent: w.accent, learners: completedLearners, percent: students ? Math.round((completedLearners / students) * 100) : 0 };
    });

    const totalSubs = submissions || 1;
    const difficultyDistribution = ['EASY', 'MEDIUM', 'HARD'].map((d) => ({ difficulty: d, count: difficultyGroups.find((g) => g.difficulty === d)?._count._all || 0 }));
    const statusDistribution = statusGroups.map((g) => ({ status: g.status, count: g._count._all, percent: Math.round((g._count._all / totalSubs) * 100) })).sort((a, b) => b.count - a.count);

    return {
      kpis: {
        students, activeToday, worlds, lessons, problems, testCases, submissions, accepted,
        acceptanceRate: submissions ? Math.round((accepted / submissions) * 100) : 0,
        bossesDefeated: bosses, totalXpAwarded: (await this.prisma.xpEvent.aggregate({ _sum: { amount: true } }))._sum.amount || 0,
      },
      charts: { days, difficultyDistribution, statusDistribution, worldCompletion, popularProblems },
      recent: {
        users: recentUsers,
        submissions: recentSubmissions.map((s) => ({ id: s.id, status: s.status, language: s.language, createdAt: s.createdAt, user: s.user, problem: s.problem })),
      },
      generatedAt: new Date(),
    };
  }

  // ── Students ────────────────────────────────────────────────
  async students(q: string, page = 1, limit = 12) {
    const p = Math.max(1, page);
    const take = Math.min(50, Math.max(1, limit));
    const where: any = q
      ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }, { username: { contains: q, mode: 'insensitive' } }, { college: { contains: q, mode: 'insensitive' } }] }
      : {};
    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: [{ role: 'asc' }, { xp: 'desc' }],
        skip: (p - 1) * take,
        take,
        include: { _count: { select: { submissions: true, progress: true, bossWins: true } } },
      }),
    ]);
    const ids = users.map((u) => u.id);
    const solved = await this.prisma.submission.findMany({ where: { userId: { in: ids }, status: 'ACCEPTED' }, distinct: ['userId', 'problemId'], select: { userId: true } });
    const solvedMap = new Map<string, number>();
    for (const s of solved) solvedMap.set(s.userId, (solvedMap.get(s.userId) || 0) + 1);
    return {
      total, page: p, pages: Math.max(1, Math.ceil(total / take)), limit: take,
      students: users.map((u) => {
        const { passwordHash, ...safe } = u;
        return {
          ...safe, rankName: rankFromLevel(u.level).name, solvedCount: solvedMap.get(u.id) || 0,
          submissionsCount: u._count.submissions, lessonsCount: u._count.progress, bossCount: u._count.bossWins,
        };
      }),
    };
  }

  async updateStudent(id: string, dto: any, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Student not found');
    const data: any = {};
    if (dto.name !== undefined) data.name = String(dto.name).trim();
    if (dto.college !== undefined) data.college = String(dto.college).trim() || 'Independent';
    if (dto.username !== undefined) {
      const username = String(dto.username).trim().toLowerCase();
      const taken = await this.prisma.user.findUnique({ where: { username }, select: { id: true } });
      if (taken && taken.id !== id) throw new BadRequestException('Username already taken');
      data.username = username;
    }
    if (dto.role !== undefined) {
      if (id === actorId && dto.role !== 'ADMIN') throw new BadRequestException('You cannot demote your own admin account');
      data.role = dto.role;
    }
    if (dto.xp !== undefined) {
      data.xp = Math.max(0, Math.round(Number(dto.xp)));
      data.level = levelFromXp(data.xp);
    }
    if (dto.coins !== undefined) data.coins = Math.max(0, Math.round(Number(dto.coins)));
    if (dto.streak !== undefined) {
      data.streak = Math.max(0, Math.round(Number(dto.streak)));
      data.bestStreak = Math.max(user.bestStreak, data.streak);
    }
    const updated = await this.prisma.user.update({ where: { id }, data });
    return { user: publicUser(updated) };
  }

  // ── Worlds & lessons ────────────────────────────────────────
  async worlds() {
    const worlds = await this.prisma.world.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { lessons: true, problems: true } }, bossBattle: { select: { title: true, id: true } } },
    });
    return { worlds };
  }

  async updateWorld(id: string, dto: any) {
    const world = await this.prisma.world.findUnique({ where: { id } });
    if (!world) throw new NotFoundException('World not found');
    const data: any = {};
    for (const key of ['title', 'titleKn', 'subtitle', 'description', 'descriptionKn', 'accent', 'accent2', 'icon']) {
      if (dto[key] !== undefined) data[key] = String(dto[key]);
    }
    for (const key of ['minLevel', 'estimatedHours', 'order']) {
      if (dto[key] !== undefined) data[key] = Math.max(0, Math.round(Number(dto[key])));
    }
    if (dto.published !== undefined) data.published = Boolean(dto.published);
    if (dto.tags !== undefined) data.tags = Array.isArray(dto.tags) ? dto.tags.map(String) : [];
    const updated = await this.prisma.world.update({ where: { id }, data });
    return { world: updated };
  }

  async lessons() {
    const lessons = await this.prisma.lesson.findMany({
      orderBy: [{ world: { order: 'asc' } }, { order: 'asc' }],
      select: {
        id: true, slug: true, order: true, title: true, titleKn: true, summary: true, summaryKn: true,
        xpReward: true, minutes: true, published: true, world: { select: { id: true, title: true, accent: true, slug: true } },
      },
    });
    return { lessons };
  }

  async lesson(id: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id }, include: { world: { select: { id: true, title: true, accent: true, slug: true } } } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return { lesson };
  }

  async updateLesson(id: string, dto: any) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    const data: any = {};
    for (const key of ['title', 'titleKn', 'summary', 'summaryKn']) if (dto[key] !== undefined) data[key] = String(dto[key]);
    if (dto.xpReward !== undefined) data.xpReward = Math.max(0, Math.round(Number(dto.xpReward)));
    if (dto.minutes !== undefined) data.minutes = Math.max(1, Math.round(Number(dto.minutes)));
    if (dto.order !== undefined) data.order = Math.max(1, Math.round(Number(dto.order)));
    if (dto.published !== undefined) data.published = Boolean(dto.published);
    if (dto.content !== undefined || dto.hookEn !== undefined || dto.hookKn !== undefined) {
      const content: any = dto.content !== undefined ? dto.content : { ...(lesson.content as any) };
      if (dto.hookEn !== undefined) content.en = { ...(content.en || {}), hook: String(dto.hookEn) };
      if (dto.hookKn !== undefined) content.kn = { ...(content.kn || {}), hook: String(dto.hookKn) };
      data.content = content;
    }
    const updated = await this.prisma.lesson.update({ where: { id }, data });
    return { lesson: updated };
  }

  // ── Problems ────────────────────────────────────────────────
  async problems() {
    const [problems, worlds] = await Promise.all([
      this.prisma.problem.findMany({
        orderBy: [{ world: { order: 'asc' } }, { order: 'asc' }],
        include: { world: { select: { id: true, title: true, accent: true, slug: true } }, testCases: { orderBy: { order: 'asc' } }, _count: { select: { submissions: true } } },
      }),
      this.prisma.world.findMany({ orderBy: { order: 'asc' }, select: { id: true, title: true, accent: true } }),
    ]);
    return { problems, worlds };
  }

  private problemData(dto: any, creating: boolean) {
    const data: any = {};
    const strings = ['slug', 'title', 'titleKn', 'statement', 'statementKn', 'inputFormat', 'outputFormat', 'constraints', 'editorial'];
    for (const key of strings) if (dto[key] !== undefined) data[key] = String(dto[key]);
    if (dto.difficulty !== undefined) data.difficulty = dto.difficulty;
    if (dto.worldId !== undefined) data.worldId = dto.worldId || null;
    for (const key of ['xpReward', 'order', 'timeLimitMs', 'memoryLimitMb']) {
      if (dto[key] !== undefined) data[key] = Math.max(0, Math.round(Number(dto[key])));
    }
    for (const key of ['isBoss', 'isDaily', 'published']) if (dto[key] !== undefined) data[key] = Boolean(dto[key]);
    if (dto.topics !== undefined) data.topics = Array.isArray(dto.topics) ? dto.topics.map(String) : [];
    if (dto.hints !== undefined) data.hints = Array.isArray(dto.hints) ? dto.hints.map(String) : [];
    if (dto.starterCode !== undefined) data.starterCode = dto.starterCode;
    if (dto.examples !== undefined) data.examples = dto.examples;
    if (creating) {
      if (!data.slug || !data.title || !data.statement || !data.worldId) throw new BadRequestException('slug, title, statement and worldId are required');
      if (!data.inputFormat || !data.outputFormat || !data.constraints) throw new BadRequestException('inputFormat, outputFormat and constraints are required');
    }
    return data;
  }

  private testsData(tests: any[]) {
    return tests.map((t, i) => ({
      input: String(t.input ?? ''),
      expectedOutput: String(t.expectedOutput ?? ''),
      isSample: Boolean(t.isSample),
      explanation: t.explanation ? String(t.explanation) : null,
      order: i,
    }));
  }

  async createProblem(dto: any) {
    if (!Array.isArray(dto.tests) || dto.tests.length === 0) throw new BadRequestException('Add at least one test case');
    const exists = await this.prisma.problem.findUnique({ where: { slug: dto.slug }, select: { id: true } });
    if (exists) throw new BadRequestException('A problem with this slug already exists');
    const data = this.problemData(dto, true);
    if (data.examples === undefined) {
      data.examples = dto.tests.filter((t: any) => t.isSample).map((t: any) => ({ input: String(t.input), output: String(t.expectedOutput), explanation: t.explanation || undefined }));
    }
    data.starterCode = data.starterCode || {};
    const problem = await this.prisma.problem.create({
      data: { ...data, testCases: { create: this.testsData(dto.tests) } },
      include: { testCases: { orderBy: { order: 'asc' } } },
    });
    return { problem };
  }

  async updateProblem(id: string, dto: any) {
    const existing = await this.prisma.problem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Problem not found');
    const data = this.problemData(dto, false);
    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      const taken = await this.prisma.problem.findUnique({ where: { slug: dto.slug }, select: { id: true } });
      if (taken) throw new BadRequestException('Slug already in use');
    }
    if (Array.isArray(dto.tests)) {
      if (dto.tests.length === 0) throw new BadRequestException('A problem needs at least one test case');
      data.testCases = { deleteMany: {}, create: this.testsData(dto.tests) };
      if (dto.examples === undefined) {
        data.examples = dto.tests.filter((t: any) => t.isSample).map((t: any) => ({ input: String(t.input), output: String(t.expectedOutput), explanation: t.explanation || undefined }));
      }
    }
    const problem = await this.prisma.problem.update({
      where: { id },
      data,
      include: { testCases: { orderBy: { order: 'asc' } }, _count: { select: { submissions: true } } },
    });
    return { problem };
  }

  async deleteProblem(id: string) {
    const problem = await this.prisma.problem.findUnique({ where: { id }, include: { _count: { select: { submissions: true } } } });
    if (!problem) throw new NotFoundException('Problem not found');
    if (problem._count.submissions > 0) throw new BadRequestException('This problem already has submissions. Unpublish it instead of deleting.');
    await this.prisma.problem.delete({ where: { id } });
    return { ok: true };
  }

  // ── Bosses ──────────────────────────────────────────────────
  async bosses() {
    const [bosses, problems] = await Promise.all([
      this.prisma.bossBattle.findMany({ include: { world: { select: { title: true, accent: true } }, problem: { select: { slug: true, title: true, difficulty: true } }, _count: { select: { completions: true } } } }),
      this.prisma.problem.findMany({ where: { isBoss: true }, select: { id: true, slug: true, title: true, worldId: true } }),
    ]);
    return { bosses, problems };
  }

  async updateBoss(id: string, dto: any) {
    const boss = await this.prisma.bossBattle.findUnique({ where: { id } });
    if (!boss) throw new NotFoundException('Boss not found');
    const data: any = {};
    if (dto.title !== undefined) data.title = String(dto.title);
    if (dto.description !== undefined) data.description = String(dto.description);
    if (dto.requiredLevel !== undefined) data.requiredLevel = Math.max(1, Math.round(Number(dto.requiredLevel)));
    if (dto.xpReward !== undefined) data.xpReward = Math.max(0, Math.round(Number(dto.xpReward)));
    const updated = await this.prisma.bossBattle.update({ where: { id }, data });
    return { boss: updated };
  }

  // ── Settings ────────────────────────────────────────────────
  async settings() {
    const rows = await this.prisma.setting.findMany();
    const map: any = {};
    for (const r of rows) map[r.key] = r.value;
    return { xp: map.xp || {}, ai: map.ai || {}, platform: map.platform || {} };
  }

  async updateSettings(dto: any) {
    for (const key of ['xp', 'ai', 'platform']) {
      if (dto[key] !== undefined) {
        await this.prisma.setting.upsert({
          where: { key },
          create: { key, value: dto[key] },
          update: { value: dto[key] },
        });
      }
    }
    return this.settings();
  }
}
