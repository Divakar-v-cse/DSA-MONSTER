import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { ProgressStatus, Role } from '@prisma/client';
import { levelProgress } from '../common/xp';

export function publicLessonContent(content: any) {
  const strip = (lang: 'en' | 'kn') => {
    const l = content?.[lang] || {};
    return {
      hook: l.hook || '',
      sections: l.sections || [],
      keyPoints: l.keyPoints || [],
      quiz: l.quiz ? { q: l.quiz.q, options: l.quiz.options } : null,
    };
  };
  return {
    visual: content?.visual || 'generic',
    complexity: content?.complexity || null,
    code: content?.code || null,
    en: strip('en'),
    kn: strip('kn'),
  };
}

@Injectable()
export class LearningService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
  ) {}

  async listWorlds(userId: string) {
    const [user, worlds, progress, bosses] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { level: true, xp: true } }),
      this.prisma.world.findMany({
        where: { published: true },
        orderBy: { order: 'asc' },
        include: {
          lessons: { where: { published: true }, orderBy: { order: 'asc' }, select: { id: true } },
          bossBattle: { select: { id: true, title: true, xpReward: true, requiredLevel: true } },
        },
      }),
      this.prisma.progress.findMany({ where: { userId }, select: { lessonId: true, status: true } }),
      this.prisma.bossCompletion.findMany({ where: { userId }, select: { bossId: true } }),
    ]);
    if (!user) throw new NotFoundException('User not found');
    const done = new Set(progress.filter((p) => p.status === ProgressStatus.COMPLETED).map((p) => p.lessonId));
    const started = new Set(progress.map((p) => p.lessonId));
    const bossDone = new Set(bosses.map((b) => b.bossId));
    return {
      user: { level: user.level, ...levelProgress(user.xp) },
      worlds: worlds.map((w) => {
        const completed = w.lessons.filter((l) => done.has(l.id)).length;
        const total = w.lessons.length;
        const bossDefeated = w.bossBattle ? bossDone.has(w.bossBattle.id) : false;
        const locked = user.level < w.minLevel;
        const status = locked ? 'LOCKED' : total > 0 && completed === total && bossDefeated ? 'COMPLETED' : started.has(w.lessons[0]?.id) || completed > 0 ? 'IN_PROGRESS' : 'AVAILABLE';
        return {
          id: w.id, slug: w.slug, order: w.order, title: w.title, titleKn: w.titleKn, subtitle: w.subtitle,
          description: w.description, descriptionKn: w.descriptionKn, accent: w.accent, accent2: w.accent2,
          art: w.art, icon: w.icon, minLevel: w.minLevel, estimatedHours: w.estimatedHours, tags: w.tags,
          lessonsTotal: total, lessonsCompleted: completed, percent: total ? Math.round((completed / total) * 100) : 0,
          status, locked, bossDefeated, boss: w.bossBattle ? { ...w.bossBattle, defeated: bossDefeated } : null,
        };
      }),
    };
  }

  async getWorld(userId: string, slug: string) {
    const [user, world] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.world.findUnique({
        where: { slug },
        include: {
          lessons: { where: { published: true }, orderBy: { order: 'asc' } },
          problems: { where: { published: true, isBoss: false }, orderBy: { order: 'asc' }, select: { id: true, slug: true, title: true, difficulty: true, xpReward: true, topics: true, order: true } },
          bossBattle: { include: { problem: { select: { id: true, slug: true, title: true, difficulty: true, topics: true, xpReward: true } } } },
        },
      }),
    ]);
    if (!user) throw new NotFoundException('User not found');
    if (!world) throw new NotFoundException('World not found');

    const [progress, bossWin, solved] = await Promise.all([
      this.prisma.progress.findMany({ where: { userId, lessonId: { in: world.lessons.map((l) => l.id) } } }),
      world.bossBattle ? this.prisma.bossCompletion.findUnique({ where: { userId_bossId: { userId, bossId: world.bossBattle.id } } }) : null,
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED', problemId: { in: world.problems.map((p) => p.id) } }, distinct: ['problemId'], select: { problemId: true } }),
    ]);
    const pmap = new Map(progress.map((p) => [p.lessonId, p]));
    const solvedSet = new Set(solved.map((s) => s.problemId));
    const locked = user.level < world.minLevel;
    const completed = world.lessons.filter((l) => pmap.get(l.id)?.status === 'COMPLETED').length;

    return {
      world: {
        id: world.id, slug: world.slug, order: world.order, title: world.title, titleKn: world.titleKn, subtitle: world.subtitle,
        description: world.description, descriptionKn: world.descriptionKn, accent: world.accent, accent2: world.accent2,
        art: world.art, icon: world.icon, minLevel: world.minLevel, estimatedHours: world.estimatedHours, tags: world.tags,
        locked, percent: world.lessons.length ? Math.round((completed / world.lessons.length) * 100) : 0,
      },
      lessons: world.lessons.map((l) => ({
        id: l.id, slug: l.slug, order: l.order, title: l.title, titleKn: l.titleKn, summary: l.summary, summaryKn: l.summaryKn,
        minutes: l.minutes, xpReward: l.xpReward,
        status: pmap.get(l.id)?.status ?? 'NOT_STARTED', quizScore: pmap.get(l.id)?.quizScore ?? 0,
        completedAt: pmap.get(l.id)?.completedAt ?? null,
      })),
      boss: world.bossBattle
        ? {
            id: world.bossBattle.id, title: world.bossBattle.title, description: world.bossBattle.description,
            requiredLevel: world.bossBattle.requiredLevel, xpReward: world.bossBattle.xpReward, badgeKey: world.bossBattle.badgeKey,
            problem: world.bossBattle.problem, defeated: Boolean(bossWin), completedAt: bossWin?.completedAt ?? null,
            locked: user.level < world.bossBattle.requiredLevel,
          }
        : null,
      practice: world.problems.map((p) => ({ ...p, solved: solvedSet.has(p.id) })),
    };
  }

  async getLesson(userId: string, slug: string, role?: Role) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { slug },
      include: {
        world: { select: { id: true, slug: true, title: true, titleKn: true, accent: true, accent2: true, minLevel: true, order: true } },
        problems: { where: { published: true, isBoss: false }, orderBy: { order: 'asc' }, select: { id: true, slug: true, title: true, difficulty: true, xpReward: true, topics: true } },
      },
    });
    if (!lesson || !lesson.published) throw new NotFoundException('Lesson not found');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.level < lesson.world.minLevel && role !== Role.ADMIN) {
      throw new ForbiddenException(`Reach level ${lesson.world.minLevel} to unlock ${lesson.world.title}`);
    }

    const [siblings, existing, solved] = await Promise.all([
      this.prisma.lesson.findMany({ where: { worldId: lesson.worldId, published: true }, orderBy: { order: 'asc' }, select: { slug: true, title: true, order: true } }),
      this.prisma.progress.findUnique({ where: { userId_lessonId: { userId, lessonId: lesson.id } } }),
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED', problemId: { in: lesson.problems.map((p) => p.id) } }, distinct: ['problemId'], select: { problemId: true } }),
    ]);

    let progress = existing;
    if (!progress) {
      progress = await this.prisma.progress.create({ data: { userId, lessonId: lesson.id, status: ProgressStatus.IN_PROGRESS } });
    }
    const idx = siblings.findIndex((s) => s.slug === slug);
    const prev = idx > 0 ? { slug: siblings[idx - 1].slug, title: siblings[idx - 1].title } : null;
    const next = idx >= 0 && idx < siblings.length - 1 ? { slug: siblings[idx + 1].slug, title: siblings[idx + 1].title } : null;
    const solvedSet = new Set(solved.map((s) => s.problemId));

    return {
      lesson: {
        id: lesson.id, slug: lesson.slug, order: lesson.order, title: lesson.title, titleKn: lesson.titleKn,
        summary: lesson.summary, summaryKn: lesson.summaryKn, minutes: lesson.minutes, xpReward: lesson.xpReward,
        world: lesson.world, content: publicLessonContent(lesson.content),
      },
      progress: { status: progress.status, quizScore: progress.quizScore, completedAt: progress.completedAt },
      prev, next,
      practice: lesson.problems.map((p) => ({ ...p, solved: solvedSet.has(p.id) })),
    };
  }

  async completeLesson(userId: string, slug: string, answers: number[], language: 'en' | 'kn' = 'en', role?: Role) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { slug },
      include: { world: { select: { minLevel: true, title: true } } },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.level < lesson.world.minLevel && role !== Role.ADMIN) {
      throw new ForbiddenException(`Reach level ${lesson.world.minLevel} to unlock ${lesson.world.title}`);
    }
    if (!Array.isArray(answers) || answers.length === 0 || typeof answers[0] !== 'number') {
      throw new BadRequestException('Submit an answer for the lesson quiz');
    }
    const content: any = lesson.content;
    const quiz = content?.en?.quiz;
    if (!quiz) throw new BadRequestException('This lesson has no quiz');
    const localizedQuiz = content?.[language]?.quiz || quiz;
    const correctIndex: number = quiz.answer;
    const explanation = localizedQuiz.explain || quiz.explain;

    const existing = await this.prisma.progress.findUnique({ where: { userId_lessonId: { userId, lessonId: lesson.id } } });
    if (existing?.status === ProgressStatus.COMPLETED) {
      return {
        passed: true, alreadyCompleted: true, score: existing.quizScore || 100, xpAwarded: 0,
        correctIndex, explanation, message: 'Lesson already completed — review is free, XP is only awarded once.',
      };
    }
    if (!existing) {
      await this.prisma.progress.create({ data: { userId, lessonId: lesson.id, status: ProgressStatus.IN_PROGRESS } });
    }
    if (answers[0] !== correctIndex) {
      return {
        passed: false, score: 0, xpAwarded: 0, correctIndex, explanation,
        message: 'Not quite. Read the explanation, then try the quiz again.',
      };
    }

    const completedAt = new Date();
    const updated = await this.prisma.progress.updateMany({
      where: { userId, lessonId: lesson.id, status: { not: ProgressStatus.COMPLETED } },
      data: { status: ProgressStatus.COMPLETED, quizScore: 100, completedAt },
    });
    if (updated.count === 0) {
      return { passed: true, alreadyCompleted: true, score: 100, xpAwarded: 0, correctIndex, explanation, message: 'Lesson already completed.' };
    }

    const config = await this.gamification.getXpConfig();
    const xp = lesson.xpReward + (config.perfectQuizBonus || 0);
    const award = await this.gamification.awardXp(userId, xp, `Lesson completed: ${lesson.title}`, 'lesson', lesson.id, { lessons: 1, perfectQuiz: 1 });
    return {
      passed: true, alreadyCompleted: false, score: 100, xpAwarded: xp, correctIndex, explanation,
      award,
      progress: { status: 'COMPLETED', quizScore: 100, completedAt },
      message: `Lesson complete! +${xp} XP`,
    };
  }
}
