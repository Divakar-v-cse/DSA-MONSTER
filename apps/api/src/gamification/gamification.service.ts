import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { dateKey, daysBetween, levelFromXp, levelProgress, rankFromLevel, weekKey, xpForLevel } from '../common/xp';

export type AwardContext = {
  solves?: number;
  lessons?: number;
  bosses?: number;
  perfectQuiz?: number;
  bossAttempts?: number;
};

const DEFAULT_XP = { lessonBase: 60, problemBase: 50, bossBase: 150, perfectQuizBonus: 15, streakBonus: 10, firstSolveBonus: 10 };

@Injectable()
export class GamificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getXpConfig(): Promise<typeof DEFAULT_XP> {
    const setting = await this.prisma.setting.findUnique({ where: { key: 'xp' } });
    return { ...DEFAULT_XP, ...((setting?.value as any) || {}) };
  }

  // ── Daily missions & weekly quests ──────────────────────────
  async ensureDaily(userId: string) {
    const today = dateKey();
    const existing = await this.prisma.userMission.findMany({ where: { userId, date: today }, include: { mission: true } });
    if (existing.length > 0) return existing;
    const missions = await this.prisma.mission.findMany({ orderBy: { id: 'asc' } });
    if (missions.length === 0) return [];
    const dayIndex = Math.floor(Date.now() / 86400000);
    const picks = [0, 1, 2].map((i) => missions[(dayIndex + i * 2) % missions.length]);
    await this.prisma.userMission.createMany({
      data: picks.map((m) => ({ userId, missionId: m.id, date: today })),
      skipDuplicates: true,
    });
    return this.prisma.userMission.findMany({ where: { userId, date: today }, include: { mission: true } });
  }

  async ensureWeekly(userId: string) {
    const wk = weekKey();
    const existing = await this.prisma.userQuest.findMany({ where: { userId, weekKey: wk }, include: { quest: true } });
    if (existing.length > 0) return existing;
    const quests = await this.prisma.quest.findMany({ orderBy: { id: 'asc' } });
    await this.prisma.userQuest.createMany({
      data: quests.map((q) => ({ userId, questId: q.id, weekKey: wk })),
      skipDuplicates: true,
    });
    return this.prisma.userQuest.findMany({ where: { userId, weekKey: wk }, include: { quest: true } });
  }

  private async applyProgress(userId: string, amount: number, ctx: AwardContext) {
    const today = dateKey();
    const missions = await this.prisma.userMission.findMany({ where: { userId, date: today }, include: { mission: true } });
    for (const um of missions) {
      if (um.completed) continue;
      const type = um.mission.targetType;
      const delta =
        type === 'solve' ? ctx.solves || 0 :
        type === 'lesson' ? ctx.lessons || 0 :
        type === 'xp' ? amount :
        type === 'perfect_quiz' ? ctx.perfectQuiz || 0 :
        type === 'boss_attempt' ? ctx.bossAttempts || 0 : 0;
      if (delta <= 0) continue;
      const progress = Math.min(um.mission.targetCount, um.progress + delta);
      await this.prisma.userMission.update({
        where: { id: um.id },
        data: { progress, completed: progress >= um.mission.targetCount },
      });
    }

    const wk = weekKey();
    const quests = await this.prisma.userQuest.findMany({ where: { userId, weekKey: wk }, include: { quest: true } });
    for (const uq of quests) {
      if (uq.completed) continue;
      const type = uq.quest.targetType;
      const delta =
        type === 'solve' ? ctx.solves || 0 :
        type === 'lesson' ? ctx.lessons || 0 :
        type === 'boss' ? ctx.bosses || 0 :
        type === 'xp' ? amount : 0;
      if (delta <= 0) continue;
      const progress = Math.min(uq.quest.targetCount, uq.progress + delta);
      await this.prisma.userQuest.update({
        where: { id: uq.id },
        data: { progress, completed: progress >= uq.quest.targetCount },
      });
    }
  }

  async trackBossAttempt(userId: string) {
    await this.ensureDaily(userId);
    const missions = await this.prisma.userMission.findMany({
      where: { userId, date: dateKey(), completed: false },
      include: { mission: true },
    });
    for (const um of missions) {
      if (um.mission.targetType !== 'boss_attempt') continue;
      const progress = Math.min(um.mission.targetCount, um.progress + 1);
      await this.prisma.userMission.update({
        where: { id: um.id },
        data: { progress, completed: progress >= um.mission.targetCount },
      });
    }
  }

  // ── XP, levels, streak ──────────────────────────────────────
  async awardXp(userId: string, amount: number, reason: string, sourceType: string, sourceId?: string, ctx: AwardContext = {}) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const now = new Date();
    let streak = user.streak;
    if (!user.lastActiveDate) streak = 1;
    else {
      const gap = daysBetween(user.lastActiveDate, now);
      if (gap === 1) streak = user.streak + 1;
      else if (gap > 1) streak = 1;
      else streak = Math.max(1, user.streak);
    }
    const newXp = user.xp + amount;
    const newLevel = levelFromXp(newXp);
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        xp: newXp,
        level: newLevel,
        streak,
        bestStreak: Math.max(user.bestStreak, streak),
        lastActiveDate: now,
      },
    });
    if (amount !== 0) {
      await this.prisma.xpEvent.create({ data: { userId, amount, reason, sourceType, sourceId: sourceId ?? null } });
    }
    await this.applyProgress(userId, amount, ctx);
    const unlockedAchievements = await this.evaluateAchievements(userId);
    const fresh = await this.prisma.user.findUnique({ where: { id: userId } });
    return {
      xpAwarded: amount,
      xp: fresh.xp,
      level: fresh.level,
      leveledUp: newLevel > user.level,
      rank: rankFromLevel(fresh.level),
      streak: fresh.streak,
      unlockedAchievements,
    };
  }

  private async achievementStats(userId: string) {
    const [user, solved, lessons, bosses, bossWins, worlds] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED' }, distinct: ['problemId'], select: { problemId: true } }),
      this.prisma.progress.count({ where: { userId, status: 'COMPLETED' } }),
      this.prisma.bossCompletion.count({ where: { userId } }),
      this.prisma.bossCompletion.findMany({ where: { userId }, include: { boss: { select: { badgeKey: true } } } }),
      this.prisma.world.findMany({ select: { id: true, lessons: { select: { id: true } }, bossBattle: { select: { id: true } } } }),
    ]);
    const completedLessons = new Set(
      (await this.prisma.progress.findMany({ where: { userId, status: 'COMPLETED' }, select: { lessonId: true } })).map((p) => p.lessonId),
    );
    const bossIds = new Set(bossWins.map((b) => b.bossId));
    let completedWorlds = 0;
    for (const w of worlds) {
      if (w.lessons.length > 0 && w.lessons.every((l) => completedLessons.has(l.id)) && w.bossBattle && bossIds.has(w.bossBattle.id)) completedWorlds++;
    }
    return {
      user,
      solves: solved.length,
      lessons,
      bosses,
      bossKeys: new Set(bossWins.map((b) => b.boss.badgeKey).filter(Boolean)),
      completedWorlds,
    };
  }

  async evaluateAchievements(userId: string) {
    const stats = await this.achievementStats(userId);
    if (!stats.user) return [];
    const [all, mine] = await Promise.all([
      this.prisma.achievement.findMany(),
      this.prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
    ]);
    const owned = new Set(mine.map((m) => m.achievementId));
    const unlocked: any[] = [];
    let bonus = 0;

    for (const a of all) {
      if (owned.has(a.id)) continue;
      const c: any = a.criteria || {};
      let ok = false;
      if (c.type === 'solves') ok = stats.solves >= c.count;
      else if (c.type === 'lessons') ok = stats.lessons >= c.count;
      else if (c.type === 'streak') ok = stats.user.streak >= c.count;
      else if (c.type === 'bosses') ok = stats.bosses >= c.count;
      else if (c.type === 'xp') ok = stats.user.xp >= c.count;
      else if (c.type === 'level') ok = stats.user.level >= c.count;
      else if (c.type === 'worlds_complete') ok = stats.completedWorlds >= c.count;
      else if (c.type === 'boss_key') ok = stats.bossKeys.has(c.key);
      if (!ok) continue;
      await this.prisma.userAchievement.create({ data: { userId, achievementId: a.id } });
      unlocked.push({ key: a.key, title: a.title, icon: a.icon, tier: a.tier, xpReward: a.xpReward });
      bonus += a.xpReward;
    }

    if (bonus > 0) {
      const fresh = await this.prisma.user.findUnique({ where: { id: userId } });
      const newXp = fresh.xp + bonus;
      await this.prisma.user.update({ where: { id: userId }, data: { xp: newXp, level: levelFromXp(newXp) } });
      for (const a of unlocked) {
        await this.prisma.xpEvent.create({
          data: { userId, amount: a.xpReward, reason: `Achievement: ${a.title}`, sourceType: 'achievement', sourceId: a.key },
        });
      }
    }
    return unlocked;
  }

  // ── Claims ──────────────────────────────────────────────────
  async claimMission(userId: string, id: string) {
    await this.ensureDaily(userId);
    const um = await this.prisma.userMission.findFirst({ where: { id, userId, date: dateKey() }, include: { mission: true } });
    if (!um) throw new NotFoundException('Mission not found');
    if (!um.completed) throw new BadRequestException('Mission is not complete yet');
    if (um.claimed) throw new BadRequestException('Mission reward already claimed');
    await this.prisma.userMission.update({ where: { id: um.id }, data: { claimed: true } });
    const award = await this.awardXp(userId, um.mission.xpReward, `Daily mission: ${um.mission.title}`, 'mission', um.id, {});
    return { claimed: true, missionId: um.id, ...award };
  }

  async claimQuest(userId: string, id: string) {
    await this.ensureWeekly(userId);
    const uq = await this.prisma.userQuest.findFirst({ where: { id, userId, weekKey: weekKey() }, include: { quest: true } });
    if (!uq) throw new NotFoundException('Quest not found');
    if (!uq.completed) throw new BadRequestException('Quest is not complete yet');
    if (uq.claimed) throw new BadRequestException('Quest reward already claimed');
    await this.prisma.userQuest.update({ where: { id: uq.id }, data: { claimed: true } });
    const award = await this.awardXp(userId, uq.quest.xpReward, `Weekly quest: ${uq.quest.title}`, 'quest', uq.id, {});
    return { claimed: true, questId: uq.id, ...award };
  }

  // ── Dashboard ───────────────────────────────────────────────
  async dashboard(userId: string) {
    await this.ensureDaily(userId);
    await this.ensureWeekly(userId);

    const [user, worlds, accepted, submissionCount, lessonsDone, bossCount, totalLessons, totalProblems, totalBosses, todayMissions, weekQuests, achievements, mine, recent, xpEvents, topUsers, totalStudents] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.world.findMany({
        orderBy: { order: 'asc' },
        include: {
          lessons: { orderBy: { order: 'asc' }, select: { id: true, slug: true, title: true, minutes: true, xpReward: true } },
          bossBattle: { select: { id: true, title: true } },
        },
      }),
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED' }, distinct: ['problemId'], select: { problemId: true } }),
      this.prisma.submission.count({ where: { userId } }),
      this.prisma.progress.count({ where: { userId, status: 'COMPLETED' } }),
      this.prisma.bossCompletion.count({ where: { userId } }),
      this.prisma.lesson.count({ where: { published: true } }),
      this.prisma.problem.count({ where: { published: true } }),
      this.prisma.bossBattle.count(),
      this.prisma.userMission.findMany({ where: { userId, date: dateKey() }, include: { mission: true } }),
      this.prisma.userQuest.findMany({ where: { userId, weekKey: weekKey() }, include: { quest: true } }),
      this.prisma.achievement.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.userAchievement.findMany({ where: { userId } }),
      this.prisma.submission.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 5, include: { problem: { select: { title: true, slug: true, difficulty: true } } } }),
      this.prisma.xpEvent.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 400 }),
      this.prisma.user.findMany({ where: { role: 'STUDENT' }, orderBy: { xp: 'desc' }, take: 5, select: { id: true, name: true, username: true, xp: true, level: true, avatarConfig: true } }),
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
    ]);
    if (!user) throw new NotFoundException('User not found');

    const solvedSet = new Set(accepted.map((s) => s.problemId));
    const progress = await this.prisma.progress.findMany({ where: { userId }, select: { lessonId: true, status: true } });
    const progressMap = new Map(progress.map((p) => [p.lessonId, p.status]));
    const bossDone = new Set((await this.prisma.bossCompletion.findMany({ where: { userId }, select: { bossId: true } })).map((b) => b.bossId));

    let continueLesson: any = null;
    for (const w of worlds) {
      for (const l of w.lessons) {
        if (progressMap.get(l.id) === 'IN_PROGRESS') {
          continueLesson = { id: l.id, slug: l.slug, title: l.title, minutes: l.minutes, xpReward: l.xpReward, worldTitle: w.title, worldSlug: w.slug, accent: w.accent };
          break;
        }
      }
      if (continueLesson) break;
    }
    if (!continueLesson) {
      for (const w of worlds) {
        if (user.level < w.minLevel) continue;
        for (const l of w.lessons) {
          if (progressMap.get(l.id) !== 'COMPLETED') {
            continueLesson = { id: l.id, slug: l.slug, title: l.title, minutes: l.minutes, xpReward: l.xpReward, worldTitle: w.title, worldSlug: w.slug, accent: w.accent };
            break;
          }
        }
        if (continueLesson) break;
      }
    }

    const worldSummaries = worlds.map((w) => {
      const completed = w.lessons.filter((l) => progressMap.get(l.id) === 'COMPLETED').length;
      const started = w.lessons.some((l) => progressMap.has(l.id));
      const boss = w.bossBattle ? bossDone.has(w.bossBattle.id) : false;
      const locked = user.level < w.minLevel;
      const percent = w.lessons.length ? Math.round((completed / w.lessons.length) * 100) : 0;
      const status = locked ? 'LOCKED' : completed === w.lessons.length && boss ? 'COMPLETED' : started || completed > 0 ? 'IN_PROGRESS' : 'AVAILABLE';
      return { id: w.id, slug: w.slug, order: w.order, title: w.title, titleKn: w.titleKn, subtitle: w.subtitle, accent: w.accent, accent2: w.accent2, icon: w.icon, art: w.art, minLevel: w.minLevel, lessonsTotal: w.lessons.length, lessonsCompleted: completed, percent, status, bossDefeated: boss, bossTitle: w.bossBattle?.title ?? null };
    });

    const unsolved = await this.prisma.problem.findMany({
      where: { published: true, id: { notIn: Array.from(solvedSet) }, world: { minLevel: { lte: Math.max(user.level + 1, 3) } } },
      orderBy: [{ order: 'asc' }, { xpReward: 'desc' }],
      take: 8,
      include: { world: { select: { title: true, slug: true, accent: true, order: true } } },
    });
    const recommended = unsolved
      .sort((a, b) => {
        const aBoss = a.isBoss ? 1 : 0;
        const bBoss = b.isBoss ? 1 : 0;
        return aBoss - bBoss || a.world.order - b.world.order || a.order - b.order;
      })
      .slice(0, 4)
      .map((p) => ({ id: p.id, slug: p.slug, title: p.title, difficulty: p.difficulty, xpReward: p.xpReward, topics: p.topics, isBoss: p.isBoss, world: p.world }));

    const weekAgo = new Date(Date.now() - 7 * 86400000);
    const weeklyXp = xpEvents.filter((e) => e.createdAt >= weekAgo).reduce((s, e) => s + e.amount, 0);
    const today = dateKey();
    const todayXp = xpEvents.filter((e) => dateKey(e.createdAt) === today).reduce((s, e) => s + e.amount, 0);
    const rank = (await this.prisma.user.count({ where: { role: 'STUDENT', xp: { gt: user.xp } } })) + 1;

    const activity: { date: string; xp: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = dateKey(new Date(Date.now() - i * 86400000));
      activity.push({ date: d, xp: xpEvents.filter((e) => dateKey(e.createdAt) === d).reduce((s, e) => s + e.amount, 0) });
    }
    const unlockedMap = new Map(mine.map((m) => [m.achievementId, m.unlockedAt]));

    return {
      user: {
        id: user.id, name: user.name, username: user.username, email: user.email, college: user.college, bio: user.bio,
        role: user.role, emailVerified: user.emailVerified, emailVerifiedAt: user.emailVerifiedAt, avatarKey: user.avatarKey, avatarConfig: user.avatarConfig, xp: user.xp, level: user.level,
        coins: user.coins, streak: user.streak, bestStreak: user.bestStreak, createdAt: user.createdAt,
        rankInfo: rankFromLevel(user.level), levelProgress: levelProgress(user.xp),
      },
      stats: {
        problemsSolved: solvedSet.size,
        totalProblems,
        lessonsCompleted: lessonsDone,
        totalLessons,
        bossesDefeated: bossCount,
        totalBosses,
        totalSubmissions: submissionCount,
        acceptanceRate: submissionCount > 0 ? Math.round((accepted.length / submissionCount) * 100) : 0,
        weeklyXp,
        todayXp,
        rank,
        totalStudents,
      },
      continueLesson,
      worlds: worldSummaries,
      dailyMissions: todayMissions.map((um) => ({
        id: um.id, key: um.mission.key, title: um.mission.title, titleKn: um.mission.titleKn, description: um.mission.description,
        targetType: um.mission.targetType, targetCount: um.mission.targetCount, progress: um.progress, completed: um.completed,
        claimed: um.claimed, xpReward: um.mission.xpReward, icon: um.mission.icon, percent: Math.min(100, Math.round((um.progress / um.mission.targetCount) * 100)),
      })),
      weeklyQuests: weekQuests.map((uq) => ({
        id: uq.id, key: uq.quest.key, title: uq.quest.title, description: uq.quest.description, targetType: uq.quest.targetType,
        targetCount: uq.quest.targetCount, progress: uq.progress, completed: uq.completed, claimed: uq.claimed,
        xpReward: uq.quest.xpReward, icon: uq.quest.icon, percent: Math.min(100, Math.round((uq.progress / uq.quest.targetCount) * 100)),
      })),
      achievements: achievements.map((a) => ({
        id: a.id, key: a.key, title: a.title, titleKn: a.titleKn, description: a.description, icon: a.icon, tier: a.tier,
        xpReward: a.xpReward, criteria: a.criteria, unlocked: unlockedMap.has(a.id), unlockedAt: unlockedMap.get(a.id) ?? null,
      })),
      recommended,
      recentActivity: recent.map((s) => ({ id: s.id, status: s.status, language: s.language, createdAt: s.createdAt, runtimeMs: s.runtimeMs, problem: s.problem })),
      activity,
      leaderboardPreview: topUsers.map((u, i) => ({
        rank: i + 1, id: u.id, name: u.name, username: u.username, xp: u.xp, level: u.level,
        rankName: rankFromLevel(u.level).name, avatarConfig: u.avatarConfig, isMe: u.id === userId,
      })),
    };
  }

  // ── Public stats (landing page) ─────────────────────────────
  async publicStats() {
    const [students, problems, lessons, worlds, accepted, top] = await Promise.all([
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
      this.prisma.problem.count({ where: { published: true } }),
      this.prisma.lesson.count({ where: { published: true } }),
      this.prisma.world.count({ where: { published: true } }),
      this.prisma.submission.count({ where: { status: 'ACCEPTED' } }),
      this.prisma.user.findMany({
        where: { role: 'STUDENT' },
        orderBy: { xp: 'desc' },
        take: 3,
        select: { id: true, name: true, username: true, college: true, xp: true, level: true, streak: true, avatarConfig: true },
      }),
    ]);
    return {
      students, problems, lessons, worlds, acceptedSubmissions: accepted,
      topLearners: top.map((u, i) => ({ rank: i + 1, ...u, rankName: rankFromLevel(u.level).name })),
    };
  }

  // ── Leaderboards ────────────────────────────────────────────
  async leaderboard(scope: string, userId?: string, college?: string) {
    const cacheKey = `lb:${scope}:${scope === 'college' ? college || 'none' : scope === 'friends' ? userId || 'anon' : 'all'}`;
    let base = await this.redis.get<any[]>(cacheKey);

    if (!base) {
      const select = { id: true, name: true, username: true, college: true, xp: true, level: true, streak: true, avatarConfig: true };
      if (scope === 'weekly') {
        const since = new Date(Date.now() - 7 * 86400000);
        const groups = await this.prisma.xpEvent.groupBy({ by: ['userId'], where: { createdAt: { gte: since } }, _sum: { amount: true } });
        const sumMap = new Map(groups.map((g) => [g.userId, g._sum.amount || 0]));
        const users = await this.prisma.user.findMany({ where: { role: 'STUDENT' }, select });
        base = users
          .map((u) => ({ ...u, score: sumMap.get(u.id) || 0 }))
          .sort((a, b) => b.score - a.score || b.xp - a.xp)
          .slice(0, 50);
      } else if (scope === 'friends' && userId) {
        const me = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
        const following = await this.prisma.friendship.findMany({ where: { followerId: userId }, select: { followingId: true } });
        const ids = [userId, ...following.map((f) => f.followingId)];
        const users = await this.prisma.user.findMany({ where: { id: { in: ids } }, select });
        base = users.map((u) => ({ ...u, score: u.xp })).sort((a, b) => b.score - a.score);
      } else if (scope === 'college' && college) {
        const users = await this.prisma.user.findMany({ where: { role: 'STUDENT', college }, select });
        base = users.map((u) => ({ ...u, score: u.xp })).sort((a, b) => b.score - a.score).slice(0, 50);
      } else {
        const users = await this.prisma.user.findMany({ where: { role: 'STUDENT' }, orderBy: { xp: 'desc' }, take: 50, select });
        base = users.map((u) => ({ ...u, score: u.xp }));
      }
      await this.redis.set(cacheKey, base, 15);
    }

    const entries = base.map((u, i) => ({
      rank: i + 1, id: u.id, name: u.name, username: u.username, college: u.college, xp: u.xp, score: u.score,
      weeklyXp: scope === 'weekly' ? u.score : undefined, level: u.level, rankName: rankFromLevel(u.level).name,
      streak: u.streak, avatarConfig: u.avatarConfig, isMe: u.id === userId,
    }));

    let me = entries.find((e) => e.isMe) || null;
    if (userId && !me) {
      const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, username: true, college: true, xp: true, level: true, streak: true, avatarConfig: true } });
      if (user) {
        let score = user.xp;
        let rank = 1;
        if (scope === 'weekly') {
          const since = new Date(Date.now() - 7 * 86400000);
          const mine = await this.prisma.xpEvent.aggregate({ where: { userId, createdAt: { gte: since } }, _sum: { amount: true } });
          score = mine._sum.amount || 0;
          const groups = await this.prisma.xpEvent.groupBy({ by: ['userId'], where: { createdAt: { gte: since } }, _sum: { amount: true } });
          rank = groups.filter((g) => (g._sum.amount || 0) > score).length + 1;
        } else {
          rank = (await this.prisma.user.count({ where: { role: 'STUDENT', xp: { gt: user.xp } } })) + 1;
        }
        me = {
          rank, id: user.id, name: user.name, username: user.username, college: user.college, xp: user.xp, score,
          weeklyXp: scope === 'weekly' ? score : undefined, level: user.level, rankName: rankFromLevel(user.level).name,
          streak: user.streak, avatarConfig: user.avatarConfig, isMe: true,
        };
      }
    }
    return { scope, entries, me, total: scope === 'global' ? await this.prisma.user.count({ where: { role: 'STUDENT' } }) : entries.length };
  }
}
