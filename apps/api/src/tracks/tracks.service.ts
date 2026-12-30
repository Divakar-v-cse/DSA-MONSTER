import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProgressStatus, SubmissionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { GamificationService } from '../gamification/gamification.service';
import { rankFromLevel } from '../common/xp';
import { MasteryAttemptDto, RunCodeDto, StageProgressDto, SubmitCodeDto, TeacherCheckDto } from './tracks.dto';

export const LOCK_MESSAGE = 'Complete the previous topic to unlock this level.';
export const TRACK_LANGUAGES = ['python', 'c', 'cpp', 'java', 'javascript'] as const;
export type TrackLanguage = (typeof TRACK_LANGUAGES)[number];

const STAGES = ['concept', 'visual', 'code', 'teacher', 'practice', 'logic', 'mastery'] as const;
type Stage = (typeof STAGES)[number];

const STAGE_LABEL: Record<Stage, string> = {
  concept: 'Concept reading',
  visual: 'Visual explanation',
  code: 'Code explanation',
  teacher: 'Teacher solves a problem',
  practice: 'You solve a problem',
  logic: 'Logic building problems',
  mastery: 'Topic mastery test',
};

const STAGE_FLAG: Record<Stage, keyof StageFlags> = {
  concept: 'conceptDone',
  visual: 'visualDone',
  code: 'codeDone',
  teacher: 'teacherDone',
  practice: 'practiceDone',
  logic: 'logicPassed',
  mastery: 'masteryPassed',
};

export const STAGE_LOCK_MESSAGE = 'Finish the previous stage to unlock this stage.';

const STATUS_ENUM: Record<string, SubmissionStatus> = {
  ACCEPTED: SubmissionStatus.ACCEPTED,
  WRONG_ANSWER: SubmissionStatus.WRONG_ANSWER,
  TIME_LIMIT_EXCEEDED: SubmissionStatus.TIME_LIMIT_EXCEEDED,
  MEMORY_LIMIT_EXCEEDED: SubmissionStatus.MEMORY_LIMIT_EXCEEDED,
  RUNTIME_ERROR: SubmissionStatus.RUNTIME_ERROR,
  COMPILE_ERROR: SubmissionStatus.COMPILE_ERROR,
  INTERNAL_ERROR: SubmissionStatus.INTERNAL_ERROR,
};

type StageFlags = {
  conceptDone: boolean;
  visualDone: boolean;
  codeDone: boolean;
  teacherDone: boolean;
  practiceDone: boolean;
  logicPassed: boolean;
  masteryPassed: boolean;
};

const EMPTY_FLAGS: StageFlags = { conceptDone: false, visualDone: false, codeDone: false, teacherDone: false, practiceDone: false, logicPassed: false, masteryPassed: false };

@Injectable()
export class TracksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly judge: JudgeService,
    private readonly gamification: GamificationService,
  ) {}

  // ------------------------------------------------------------------ helpers

  private normalizeLang(input: string): TrackLanguage {
    const raw = (input || '').trim().toLowerCase();
    const alias: Record<string, TrackLanguage> = {
      python: 'python',
      python3: 'python',
      py: 'python',
      c: 'c',
      cpp: 'cpp',
      'c++': 'cpp',
      cplusplus: 'cpp',
      java: 'java',
      javascript: 'javascript',
      js: 'javascript',
      node: 'javascript',
      nodejs: 'javascript',
    };
    const key = alias[raw];
    if (!key) throw new BadRequestException('Unknown language. Choose python, c, cpp, java or javascript.');
    return key;
  }

  private publicLanguage(language: any) {
    return {
      key: language.key,
      name: language.name,
      tagline: language.tagline,
      description: language.description,
      color: language.color,
      color2: language.color2,
      icon: language.icon,
      order: language.order,
    };
  }

  private async loadLanguage(langKey: string) {
    const key = this.normalizeLang(langKey);
    const language = await this.prisma.language.findUnique({ where: { key } });
    if (!language) throw new NotFoundException('Language track not found');
    return language;
  }

  /**
   * Loads a topic and enforces strict sequential unlocking on the server.
   * A topic is accessible only when every earlier topic has a TopicCompletion row.
   */
  private async resolveTopic(userId: string, langKey: string, slug: string) {
    const language = await this.loadLanguage(langKey);
    const topic = await this.prisma.trackTopic.findUnique({ where: { languageId_slug: { languageId: language.id, slug } } });
    if (!topic) throw new NotFoundException('Topic not found');

    const completion = await this.prisma.topicCompletion.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
    if (!completion) {
      const earlier = await this.prisma.trackTopic.findMany({
        where: { languageId: language.id, order: { lt: topic.order }, published: true },
        select: { id: true },
        orderBy: { order: 'asc' },
      });
      const done = earlier.length
        ? await this.prisma.topicCompletion.count({ where: { userId, topicId: { in: earlier.map((t) => t.id) } } })
        : 0;
      if (done < earlier.length) {
        throw new ForbiddenException({ code: 'TOPIC_LOCKED', message: LOCK_MESSAGE });
      }
    }
    if (!topic.published) {
      throw new ForbiddenException({ code: 'CONTENT_COMING_SOON', message: 'This topic is being written and validated. It opens as soon as it is published.' });
    }
    const contentLanguage = (topic.content as any)?.language;
    if (contentLanguage && contentLanguage !== language.key) {
      throw new ForbiddenException({ code: 'CONTENT_LANGUAGE_MISMATCH', message: 'This lesson does not belong to the ' + language.name + ' track.' });
    }
    return { language, topic, completion };
  }

  private async ensureProgress(userId: string, languageId: string, topicId: string) {
    return this.prisma.trackProgress.upsert({
      where: { userId_topicId: { userId, topicId } },
      create: { userId, languageId, topicId, status: ProgressStatus.IN_PROGRESS },
      update: {},
    });
  }

  private flags(p: any): StageFlags {
    return {
      conceptDone: !!p?.conceptDone,
      visualDone: !!p?.visualDone,
      codeDone: !!p?.codeDone,
      teacherDone: !!p?.teacherDone,
      practiceDone: !!p?.practiceDone,
      logicPassed: !!p?.logicPassed,
      masteryPassed: !!p?.masteryPassed,
    };
  }

  private missingStages(flags: StageFlags): Stage[] {
    return STAGES.filter((s) => !flags[STAGE_FLAG[s]]);
  }

  /** Stage states derived on the server: DONE, AVAILABLE (first unfinished) or LOCKED (everything after). */
  private stageStates(flags: StageFlags) {
    const out: { stage: Stage; label: string; status: 'LOCKED' | 'AVAILABLE' | 'DONE' }[] = [];
    let prev = true;
    for (const s of STAGES) {
      const done = !!flags[STAGE_FLAG[s]];
      out.push({ stage: s, label: STAGE_LABEL[s], status: done ? 'DONE' : prev ? 'AVAILABLE' : 'LOCKED' });
      prev = prev && done;
    }
    return out;
  }

  private assertStageOpen(flags: StageFlags, stage: Stage) {
    const st = this.stageStates(flags).find((x) => x.stage === stage);
    if (st && st.status === 'LOCKED') {
      throw new ForbiddenException({ code: 'STAGE_LOCKED', stage, message: STAGE_LOCK_MESSAGE });
    }
  }

  /** The delivered content never contains assessment answer keys. */
  private publicContent(content: any) {
    const c: any = content ? JSON.parse(JSON.stringify(content)) : {};
    if (c.teacher?.check) {
      delete c.teacher.check.answer;
      delete c.teacher.check.explain;
    }
    if (Array.isArray(c.mastery?.questions)) {
      c.mastery.questions = c.mastery.questions.map((q: any) => ({ kind: q.kind, prompt: q.prompt, options: q.options }));
    }
    return c;
  }

  private async applyProblemProgress(userId: string, topicId: string, kind: string) {
    if (kind === 'GUIDED') {
      await this.prisma.trackProgress.update({ where: { userId_topicId: { userId, topicId } }, data: { practiceDone: true } });
      return;
    }
    const logic = await this.prisma.trackProblem.findMany({ where: { topicId, kind: 'LOGIC', published: true }, select: { id: true } });
    if (!logic.length) return;
    const accepted = await this.prisma.trackSubmission.findMany({
      where: { userId, status: SubmissionStatus.ACCEPTED, problemId: { in: logic.map((l) => l.id) } },
      select: { problemId: true },
      distinct: ['problemId'],
    });
    if (accepted.length >= logic.length) {
      await this.prisma.trackProgress.update({ where: { userId_topicId: { userId, topicId } }, data: { logicPassed: true } });
    }
  }

  private async problemGate(userId: string, topicId: string, kind: string) {
    const p = await this.prisma.trackProgress.findUnique({ where: { userId_topicId: { userId, topicId } } });
    const flags = p ? this.flags(p) : { ...EMPTY_FLAGS };
    this.assertStageOpen(flags, kind === 'GUIDED' ? 'practice' : 'logic');
  }

  // ------------------------------------------------------------------ languages

  async listLanguages(userId: string) {
    const [languages, totals, soon, moduleCounts, done, user] = await Promise.all([
      this.prisma.language.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.trackTopic.groupBy({ by: ['languageId'], where: { published: true }, _count: { _all: true } }),
      this.prisma.trackTopic.groupBy({ by: ['languageId'], where: { published: false }, _count: { _all: true } }),
      this.prisma.trackModule.groupBy({ by: ['languageId'], _count: { _all: true } }),
      this.prisma.topicCompletion.groupBy({ by: ['languageId'], where: { userId }, _count: { _all: true } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { selectedLanguage: true, evolutionPoints: true } }),
    ]);
    const totalMap = new Map(totals.map((t) => [t.languageId, t._count._all]));
    const soonMap = new Map(soon.map((t) => [t.languageId, t._count._all]));
    const moduleMap = new Map(moduleCounts.map((t) => [t.languageId, t._count._all]));
    const doneMap = new Map(done.map((t) => [t.languageId, t._count._all]));
    return {
      selected: user?.selectedLanguage ?? null,
      evolutionPoints: user?.evolutionPoints ?? 0,
      languages: languages.map((l) => {
        const totalTopics = totalMap.get(l.id) ?? 0;
        const completedTopics = doneMap.get(l.id) ?? 0;
        return {
          ...this.publicLanguage(l),
          totalTopics,
          completedTopics,
          moduleCount: moduleMap.get(l.id) ?? 0,
          comingSoonTopics: soonMap.get(l.id) ?? 0,
          percent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
          selected: user?.selectedLanguage === l.key,
          started: completedTopics > 0,
        };
      }),
    };
  }

  async selectLanguage(userId: string, rawLang: string) {
    const key = this.normalizeLang(rawLang);
    const language = await this.loadLanguage(key);
    await this.prisma.user.update({ where: { id: userId }, data: { selectedLanguage: language.key } });
    return { selected: language.key, language: this.publicLanguage(language) };
  }

  // ------------------------------------------------------------------ roadmap

  async roadmap(userId: string, langKey: string) {
    const language = await this.loadLanguage(langKey);
    const [modules, topics, completions, progresses] = await Promise.all([
      this.prisma.trackModule.findMany({ where: { languageId: language.id }, orderBy: { order: 'asc' } }),
      this.prisma.trackTopic.findMany({
        where: { languageId: language.id },
        orderBy: { order: 'asc' },
        select: { id: true, slug: true, order: true, title: true, titleKn: true, summary: true, summaryKn: true, minutes: true, xpReward: true, evolutionPoints: true, moduleId: true, published: true },
      }),
      this.prisma.topicCompletion.findMany({ where: { userId, languageId: language.id } }),
      this.prisma.trackProgress.findMany({ where: { userId, languageId: language.id } }),
    ]);

    const completedMap = new Map(completions.map((c) => [c.topicId, c]));
    const progressMap = new Map(progresses.map((p) => [p.topicId, p]));
    const currentTopic = topics.find((t) => t.published && !completedMap.has(t.id)) ?? null;

    const decorated = topics.map((t) => {
      const completion = completedMap.get(t.id);
      const progress = progressMap.get(t.id);
      const status: 'COMPLETED' | 'CURRENT' | 'LOCKED' | 'COMING_SOON' = completion ? 'COMPLETED' : !t.published ? 'COMING_SOON' : currentTopic?.id === t.id ? 'CURRENT' : 'LOCKED';
      return {
        id: t.id,
        slug: t.slug,
        order: t.order,
        title: t.title,
        titleKn: t.titleKn,
        summary: t.summary,
        summaryKn: t.summaryKn,
        minutes: t.minutes,
        xpReward: t.xpReward,
        evolutionPoints: t.evolutionPoints,
        moduleId: t.moduleId,
        status,
        published: t.published,
        stages: progress ? this.flags(progress) : null,
        completedAt: completion?.completedAt ?? null,
        badgeKey: completion?.badgeKey ?? null,
      };
    });

    const modulesOut = modules.map((m) => ({
      id: m.id,
      order: m.order,
      title: m.title,
      titleKn: m.titleKn,
      description: m.description,
      icon: m.icon,
      topics: decorated.filter((t) => t.moduleId === m.id),
    }));

    const completedTopics = completions.length;
    const totalTopics = topics.filter((t) => t.published).length;
    const comingSoonTopics = topics.length - totalTopics;
    const currentModule = currentTopic ? modules.find((m) => m.id === currentTopic.moduleId) ?? null : null;

    return {
      language: this.publicLanguage(language),
      modules: modulesOut,
      summary: {
        totalTopics,
        comingSoonTopics,
        completedTopics,
        lockedTopics: Math.max(0, totalTopics - completedTopics - (currentTopic ? 1 : 0)),
        percent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
        allCompleted: completedTopics === totalTopics && totalTopics > 0,
        xpEarned: completions.reduce((sum, c) => sum + c.xpAwarded, 0),
        evolutionPoints: completions.reduce((sum, c) => sum + c.evolutionPoints, 0),
        currentTopic: currentTopic
          ? {
              slug: currentTopic.slug,
              title: currentTopic.title,
              titleKn: currentTopic.titleKn,
              order: currentTopic.order,
              moduleOrder: currentModule?.order ?? null,
              moduleTitle: currentModule?.title ?? null,
              moduleTitleKn: currentModule?.titleKn ?? null,
            }
          : null,
      },
    };
  }

  async progress(userId: string, langKey?: string) {
    let key = langKey;
    if (!key) {
      const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { selectedLanguage: true } });
      key = user?.selectedLanguage ?? 'python';
    }
    let base;
    try {
      base = await this.roadmap(userId, key);
    } catch {
      base = await this.roadmap(userId, 'python');
      key = 'python';
    }
    const language = await this.prisma.language.findUnique({ where: { key: this.normalizeLang(key!) } });
    const [user, xpToday, byStatus, completionsToday, solved] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { xp: true, level: true, evolutionPoints: true, selectedLanguage: true, streak: true } }),
      this.prisma.xpEvent.aggregate({ _sum: { amount: true }, where: { userId, createdAt: { gte: this.startOfDay() } } }),
      this.prisma.trackSubmission.groupBy({ by: ['status'], where: { userId, problem: { languageId: language!.id } }, _count: { _all: true } }),
      this.prisma.topicCompletion.count({ where: { userId, languageId: language!.id, completedAt: { gte: this.startOfDay() } } }),
      this.prisma.trackSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED, problem: { languageId: language!.id } }, distinct: ['problemId'], select: { problemId: true } }),
    ]);
    const attempts = byStatus.reduce((sum, s) => sum + s._count._all, 0);
    const accepted = byStatus.find((s) => s.status === SubmissionStatus.ACCEPTED)?._count._all ?? 0;

    return {
      ...base,
      stats: {
        xpToday: xpToday._sum.amount ?? 0,
        topicsToday: completionsToday,
        dailyGoalXp: 150,
        challengeAttempts: attempts,
        challengeAccepted: accepted,
        challengeSuccessRate: attempts ? Math.round((accepted / attempts) * 100) : 0,
        solvedProblems: solved.length,
        streak: user?.streak ?? 0,
      },
      user: {
        xp: user?.xp ?? 0,
        level: user?.level ?? 1,
        rank: rankFromLevel(user?.level ?? 1).name,
        evolutionPoints: user?.evolutionPoints ?? 0,
        selectedLanguage: user?.selectedLanguage ?? null,
      },
    };
  }

  private startOfDay() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  // ------------------------------------------------------------------ topic workspace

  async openTopic(userId: string, langKey: string, slug: string) {
    const { language, topic, completion } = await this.resolveTopic(userId, langKey, slug);
    await this.ensureProgress(userId, language.id, topic.id);

    const [progress, problems, allTopics, accepted, grouped, module] = await Promise.all([
      this.prisma.trackProgress.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } }),
      this.prisma.trackProblem.findMany({
        where: { topicId: topic.id, published: true },
        orderBy: { order: 'asc' },
        select: { id: true, slug: true, title: true, titleKn: true, kind: true, difficulty: true, statement: true, statementKn: true, inputFormat: true, outputFormat: true, constraints: true, examples: true, hints: true, starterCode: true, xpReward: true, order: true },
      }),
      this.prisma.trackTopic.findMany({ where: { languageId: language.id, published: true }, orderBy: { order: 'asc' }, select: { slug: true, title: true, titleKn: true, order: true, id: true } }),
      this.prisma.trackSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED, problem: { topicId: topic.id } }, select: { problemId: true } }),
      this.prisma.trackSubmission.groupBy({ by: ['problemId'], where: { userId, problem: { topicId: topic.id } }, _count: { _all: true } }),
      this.prisma.trackModule.findUnique({ where: { id: topic.moduleId } }),
    ]);

    const solvedSet = new Set(accepted.map((s) => s.problemId));
    const attemptsMap = new Map(grouped.map((g) => [g.problemId, g._count._all]));
    const idx = allTopics.findIndex((t) => t.id === topic.id);
    const prev = idx > 0 ? allTopics[idx - 1] : null;
    const next = idx >= 0 && idx < allTopics.length - 1 ? allTopics[idx + 1] : null;

    const flags = progress ? this.flags(progress) : { ...EMPTY_FLAGS };
    const stages = this.stageStates(flags);

    return {
      language: this.publicLanguage(language),
      stages,
      activeStage: stages.find((x) => x.status !== 'DONE')?.stage ?? null,
      topic: {
        id: topic.id,
        slug: topic.slug,
        order: topic.order,
        title: topic.title,
        titleKn: topic.titleKn,
        summary: topic.summary,
        summaryKn: topic.summaryKn,
        minutes: topic.minutes,
        xpReward: topic.xpReward,
        evolutionPoints: topic.evolutionPoints,
        module: module ? { order: module.order, title: module.title, titleKn: module.titleKn } : null,
        content: this.publicContent(topic.content),
        totalTopics: allTopics.length,
      },
      progress: {
        ...flags,
        status: progress?.status ?? ProgressStatus.IN_PROGRESS,
        attempts: ((progress?.exerciseResults as any)?.attempts as any[]) ?? [],
        teacherAttempts: progress?.teacherAttempts ?? 0,
        masteryAttempts: progress?.masteryAttempts ?? 0,
        bestMasteryScore: progress?.bestMasteryScore ?? 0,
      },
      completion: completion
        ? {
            badgeKey: completion.badgeKey,
            xpAwarded: completion.xpAwarded,
            evolutionPoints: completion.evolutionPoints,
            completedAt: completion.completedAt,
          }
        : null,
      problems: problems.map((p) => ({
        slug: p.slug,
        title: p.title,
        titleKn: p.titleKn,
        kind: p.kind,
        difficulty: p.difficulty,
        statement: p.statement,
        statementKn: p.statementKn,
        inputFormat: p.inputFormat,
        outputFormat: p.outputFormat,
        constraints: p.constraints,
        examples: p.examples,
        hints: p.hints,
        starterCode: p.starterCode,
        xpReward: p.xpReward,
        order: p.order,
        solved: solvedSet.has(p.id),
        attempts: attemptsMap.get(p.id) ?? 0,
      })),
      navigation: {
        prev: prev ? { slug: prev.slug, title: prev.title, titleKn: prev.titleKn } : null,
        next: next ? { slug: next.slug, title: next.title, titleKn: next.titleKn, locked: !completion } : null,
      },
    };
  }

  async setStage(userId: string, langKey: string, slug: string, dto: StageProgressDto) {
    const { language, topic } = await this.resolveTopic(userId, langKey, slug);
    const current = await this.ensureProgress(userId, language.id, topic.id);
    this.assertStageOpen(this.flags(current), dto.stage);

    if (dto.stage === 'practice') {
      // Written practice notes are saved with the practice stage. The stage itself is completed only by an
      // accepted GUIDED coding submission (see submitCode), so opening or typing text never completes it.
      const attempts = Array.isArray(dto.attempts) ? dto.attempts : [];
      const valid = attempts.length >= 2 && attempts.every((a) => typeof a?.text === 'string' && a.text.trim().length >= 3);
      if (!valid) throw new BadRequestException('Write an answer for both practice exercises before saving them.');
      await this.prisma.trackProgress.update({
        where: { userId_topicId: { userId, topicId: topic.id } },
        data: { exerciseResults: { attempts: attempts.map((a, i) => ({ exercise: Number(a.exercise ?? i), text: String(a.text).slice(0, 4000) })) } as any },
      });
    } else {
      const field = STAGE_FLAG[dto.stage];
      await this.prisma.trackProgress.update({ where: { userId_topicId: { userId, topicId: topic.id } }, data: { [field]: true } });
    }

    const progress = await this.prisma.trackProgress.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
    const completion = await this.prisma.topicCompletion.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
    const flags = this.flags(progress);
    return {
      progress: { ...flags, completed: !!completion },
      stages: this.stageStates(flags),
      missingStages: this.missingStages(flags),
    };
  }

  // ------------------------------------------------------------------ teacher example + mastery test

  async teacherCheck(userId: string, langKey: string, slug: string, dto: TeacherCheckDto) {
    const { language, topic } = await this.resolveTopic(userId, langKey, slug);
    const current = await this.ensureProgress(userId, language.id, topic.id);
    this.assertStageOpen(this.flags(current), 'teacher');
    const check = (topic.content as any)?.teacher?.check;
    if (!check || !Array.isArray(check.options)) throw new BadRequestException('This topic has no teacher check configured');
    const passed = dto.answer === check.answer;
    const updated = await this.prisma.trackProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: { teacherAttempts: { increment: 1 }, ...(passed ? { teacherDone: true } : {}) },
    });
    const flags = this.flags(updated);
    return {
      passed,
      correctAnswer: check.answer,
      explain: check.explain,
      progress: flags,
      stages: this.stageStates(flags),
      message: passed ? 'You understood the teacher solution. Now solve a similar problem yourself.' : 'Re-read the thinking steps and try again.',
    };
  }

  async attemptMastery(userId: string, langKey: string, slug: string, dto: MasteryAttemptDto) {
    const { language, topic } = await this.resolveTopic(userId, langKey, slug);
    const current = await this.ensureProgress(userId, language.id, topic.id);
    this.assertStageOpen(this.flags(current), 'mastery');
    const mastery = (topic.content as any)?.mastery;
    const questions: any[] = Array.isArray(mastery?.questions) ? mastery.questions : [];
    if (!questions.length) throw new BadRequestException('This topic has no mastery test configured');
    const passPercent: number = Number(mastery.passPercent ?? 80);
    const answers = Array.isArray(dto.answers) ? dto.answers : [];
    const results = questions.map((q, i) => {
      const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
      return {
        index: i,
        kind: q.kind,
        prompt: q.prompt,
        options: q.options,
        yourAnswer: chosen,
        correctAnswer: q.answer,
        correct: chosen === q.answer,
        explain: q.explain,
        tag: q.tag ?? 'general',
      };
    });
    const correct = results.filter((r) => r.correct).length;
    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= passPercent;
    const weakTags = Array.from(new Set(results.filter((r) => !r.correct).map((r) => r.tag).filter(Boolean)));
    const updated = await this.prisma.trackProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: {
        masteryAttempts: { increment: 1 },
        lastMasteryAt: new Date(),
        bestMasteryScore: Math.max(current.bestMasteryScore ?? 0, score),
        ...(passed ? { masteryPassed: true } : {}),
        masteryResults: { lastScore: score, weakTags, at: new Date().toISOString() } as any,
      },
    });
    const flags = this.flags(updated);
    return {
      passed,
      score,
      correct,
      total: questions.length,
      passPercent,
      bestScore: updated.bestMasteryScore,
      attempts: updated.masteryAttempts,
      results,
      weakTags,
      progress: flags,
      stages: this.stageStates(flags),
      canComplete: this.missingStages(flags).length <= 1 && passed,
      message: passed ? 'Mastery test passed. Complete the topic to claim your reward.' : 'Not yet — study the explanations below and take the test again.',
    };
  }

  // ------------------------------------------------------------------ code execution

  private async findProblem(topicId: string, problemSlug: string) {
    const found = await this.prisma.trackProblem.findFirst({
      where: { topicId, slug: problemSlug, published: true },
      include: { testCases: { orderBy: { order: 'asc' } } },
    });
    if (!found) throw new NotFoundException('Challenge not found in this topic');
    if (found.testCases.length === 0) throw new BadRequestException('This challenge has no tests configured');
    return found;
  }

  private assertSameLanguage(trackLang: string, requested: string | undefined, trackName: string) {
    if (!requested) return;
    const lang = this.normalizeLang(requested);
    if (lang !== trackLang) throw new BadRequestException(`This learning track uses ${trackName}. Select ${trackName} in the editor to run your code.`);
  }

  private overallStatus(results: { status: string }[]): string {
    if (results.some((r) => r.status === 'COMPILE_ERROR')) return 'COMPILE_ERROR';
    const firstBad = results.find((r) => r.status !== 'ACCEPTED' && r.status !== 'INTERNAL_ERROR');
    if (firstBad) return firstBad.status;
    if (results.some((r) => r.status === 'INTERNAL_ERROR')) return 'INTERNAL_ERROR';
    return 'ACCEPTED';
  }

  async runCode(userId: string, langKey: string, slug: string, dto: RunCodeDto) {
    const { language, topic } = await this.resolveTopic(userId, langKey, slug);
    this.assertSameLanguage(language.key, dto.language, language.name);
    const problem = await this.findProblem(topic.id, dto.problem);
    await this.problemGate(userId, topic.id, problem.kind);
    const samples = problem.testCases.filter((t) => t.isSample);
    const tests = (samples.length ? samples : problem.testCases.slice(0, 2)).map((t) => ({ input: t.input, expected: t.expectedOutput }));
    if (!tests.length) throw new BadRequestException('No sample tests configured');

    let evaluation;
    try {
      evaluation = await this.judge.evaluateCode(language.key as any, dto.sourceCode, tests, { timeLimitMs: 4000, memoryLimitMb: 256 });
    } catch (err: any) {
      return {
        mode: 'run',
        status: 'INTERNAL_ERROR',
        passedTests: 0,
        totalTests: tests.length,
        results: [],
        compileOutput: null,
        message: `Execution service error: ${err?.message || 'unknown'}`,
      };
    }
    const results = evaluation.results.map((r, i) => ({
      index: i,
      status: r.status,
      passed: r.status === 'ACCEPTED',
      runtimeMs: r.runtimeMs,
      input: tests[i].input,
      expected: tests[i].expected,
      actual: r.stdout,
      stderr: (r.stderr || '').slice(0, 600),
    }));
    return {
      mode: 'run',
      status: this.overallStatus(results),
      passedTests: results.filter((r) => r.passed).length,
      totalTests: tests.length,
      results,
      compileOutput: evaluation.compileOutput ?? null,
    };
  }

  async submitCode(userId: string, langKey: string, slug: string, dto: SubmitCodeDto) {
    const { language, topic, completion } = await this.resolveTopic(userId, langKey, slug);
    this.assertSameLanguage(language.key, dto.language, language.name);
    const problem = await this.findProblem(topic.id, dto.problem);
    await this.problemGate(userId, topic.id, problem.kind);
    const tests = problem.testCases.map((t) => ({ input: t.input, expected: t.expectedOutput, isSample: t.isSample }));

    let evaluation;
    try {
      evaluation = await this.judge.evaluateCode(language.key as any, dto.sourceCode, tests.map(({ input, expected }) => ({ input, expected })), { timeLimitMs: 3000, memoryLimitMb: 256 });
    } catch (err: any) {
      return {
        mode: 'submit',
        accepted: false,
        status: 'INTERNAL_ERROR',
        passedTests: 0,
        totalTests: tests.length,
        results: [],
        compileOutput: null,
        message: `Execution service error: ${err?.message || 'unknown'}`,
      };
    }

    const status = this.overallStatus(evaluation.results);
    const passedTests = evaluation.results.filter((r) => r.status === 'ACCEPTED').length;
    const firstFailure = evaluation.results.find((r) => r.status !== 'ACCEPTED');
    const errorMessage = evaluation.compileOutput || firstFailure?.stderr || (firstFailure ? `Failed: ${firstFailure.status}` : null);
    const integrity = dto.integrity ?? {};
    const pastesBlocked = Math.max(0, Number(integrity.pastesBlocked ?? 0) || 0);
    const bulkInsertions = Math.max(0, Number(integrity.bulkInsertions ?? 0) || 0);
    const flagged = pastesBlocked > 0 || bulkInsertions > 0;

    // Sample tests are returned in full; hidden tests only reveal pass/fail and status.
    const results = evaluation.results.map((r, i) => ({
      index: i,
      hidden: !tests[i].isSample,
      status: r.status,
      passed: r.status === 'ACCEPTED',
      runtimeMs: r.runtimeMs,
      ...(tests[i].isSample
        ? { input: tests[i].input, expected: tests[i].expected, actual: r.stdout.slice(0, 4000), stderr: (r.stderr || '').slice(0, 600) }
        : {}),
    }));

    const submission = await this.prisma.trackSubmission.create({
      data: {
        userId,
        problemId: problem.id,
        language: language.key,
        sourceCode: dto.sourceCode,
        status: STATUS_ENUM[status] ?? SubmissionStatus.INTERNAL_ERROR,
        passedTests,
        totalTests: tests.length,
        runtimeMs: evaluation.results.reduce((max, r) => Math.max(max, r.runtimeMs || 0), 0) || null,
        errorMessage: errorMessage?.slice(0, 2000) ?? null,
        results: { tests: results, integrity: { pastesBlocked, bulkInsertions, focusLost: Number(integrity.focusLost ?? 0) || 0, elapsedMs: Number(integrity.elapsedMs ?? 0) || 0, flagged } } as any,
      },
    });

    // Accepted solutions advance the stage: GUIDED -> practice stage, all LOGIC solved -> logic stage.
    if (status === 'ACCEPTED') await this.applyProblemProgress(userId, topic.id, problem.kind);

    // Recompute topic state after this attempt.
    const [progress, problems, accepted] = await Promise.all([
      this.prisma.trackProgress.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } }),
      this.prisma.trackProblem.findMany({ where: { topicId: topic.id, published: true }, select: { id: true, slug: true, kind: true } }),
      this.prisma.trackSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED, problem: { topicId: topic.id } }, select: { problemId: true } }),
    ]);
    const solvedSet = new Set(accepted.map((a) => a.problemId));
    const flags = progress ? this.flags(progress) : { ...EMPTY_FLAGS };
    const missing = this.missingStages(flags);
    const unsolved = problems.filter((p) => !solvedSet.has(p.id)).map((p) => p.slug);
    const logicProblems = problems.filter((p) => (p as any).kind === 'LOGIC');

    return {
      mode: 'submit',
      submissionId: submission.id,
      kind: problem.kind,
      accepted: status === 'ACCEPTED',
      stageFlags: flags,
      stages: this.stageStates(flags),
      logicSolved: logicProblems.filter((p) => solvedSet.has(p.id)).length,
      logicTotal: logicProblems.length,
      status,
      passedTests,
      totalTests: tests.length,
      results,
      compileOutput: evaluation.compileOutput ?? null,
      flagged,
      integrity: { pastesBlocked, bulkInsertions },
      solvedCount: solvedSet.size,
      totalProblems: problems.length,
      canComplete: !completion && missing.length === 0 && unsolved.length === 0,
      missingStages: missing,
      unsolvedProblems: unsolved,
    };
  }

  // ------------------------------------------------------------------ completion

  async completeTopic(userId: string, langKey: string, slug: string) {
    const { language, topic, completion } = await this.resolveTopic(userId, langKey, slug);
    const totalTopics = await this.prisma.trackTopic.count({ where: { languageId: language.id, published: true } });

    if (completion) {
      return this.rewardPayload(userId, language, topic, completion, completion.xpAwarded > 0, totalTopics, true);
    }

    const [progress, problems, accepted] = await Promise.all([
      this.prisma.trackProgress.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } }),
      this.prisma.trackProblem.findMany({ where: { topicId: topic.id, published: true }, orderBy: { order: 'asc' }, select: { id: true, slug: true, title: true } }),
      this.prisma.trackSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED, problem: { topicId: topic.id } }, select: { problemId: true } }),
    ]);

    if (!progress) throw new ConflictException({ code: 'TOPIC_NOT_STARTED', message: 'Open the topic and finish its stages first.' });
    const flags = this.flags(progress);
    const missing = this.missingStages(flags);
    const solvedSet = new Set(accepted.map((a) => a.problemId));
    const unsolved = problems.filter((p) => !solvedSet.has(p.id));

    if (missing.length || unsolved.length) {
      throw new ConflictException({
        code: 'TOPIC_NOT_FINISHED',
        message: 'Finish every learning stage and pass all coding challenges before completing this topic.',
        missingStages: missing,
        unsolvedProblems: unsolved.map((p) => p.slug),
      });
    }

    const badgeKey = `badge--${language.key}--${topic.slug}`;
    let created;
    try {
      created = await this.prisma.$transaction(async (tx) => {
        const c = await tx.topicCompletion.create({
          data: { userId, languageId: language.id, topicId: topic.id, badgeKey, xpAwarded: topic.xpReward, evolutionPoints: topic.evolutionPoints },
        });
        await tx.trackProgress.update({
          where: { userId_topicId: { userId, topicId: topic.id } },
          data: { status: ProgressStatus.COMPLETED, completedAt: new Date() },
        });
        await tx.user.update({ where: { id: userId }, data: { evolutionPoints: { increment: topic.evolutionPoints } } });
        return c;
      });
    } catch (err: any) {
      // A concurrent request completed the topic first; return the stored reward.
      if (err?.code === 'P2002') {
        const existing = await this.prisma.topicCompletion.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
        if (existing) return this.rewardPayload(userId, language, topic, existing, existing.xpAwarded > 0, totalTopics, true);
      }
      throw err;
    }

    const award = await this.gamification.awardXp(userId, topic.xpReward, `Topic completed: ${topic.title}`, 'topic', topic.id, { lessons: 1 });
    return this.rewardPayload(userId, language, topic, created, true, totalTopics, false, award);
  }

  private async rewardPayload(userId: string, language: any, topic: any, completion: any, completedNow: boolean, totalTopics: number, alreadyCompleted: boolean, award?: any) {
    const [completedCount, nextTopic, user] = await Promise.all([
      this.prisma.topicCompletion.count({ where: { userId, languageId: language.id } }),
      this.prisma.trackTopic.findFirst({ where: { languageId: language.id, order: { gt: topic.order }, published: true }, orderBy: { order: 'asc' }, select: { slug: true, title: true, titleKn: true, order: true, minutes: true, xpReward: true } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { xp: true, level: true, evolutionPoints: true } }),
    ]);
    const percent = totalTopics ? Math.round((completedCount / totalTopics) * 100) : 0;
    const moduleLabel = topic.moduleId?.split('--').pop();
    return {
      completed: true,
      alreadyCompleted,
      topic: { slug: topic.slug, title: topic.title, titleKn: topic.titleKn, order: topic.order, moduleOrder: moduleLabel ? Number(moduleLabel) : null },
      reward: {
        xp: completion.xpAwarded,
        evolutionPoints: completion.evolutionPoints,
        badgeKey: completion.badgeKey,
        percent,
        completedTopics: completedCount,
        totalTopics,
        nextTopic: nextTopic ? { slug: nextTopic.slug, title: nextTopic.title, titleKn: nextTopic.titleKn, order: nextTopic.order, minutes: nextTopic.minutes, xpReward: nextTopic.xpReward } : null,
        leveledUp: award?.leveledUp ?? false,
        level: award?.level ?? user?.level ?? 1,
        rank: rankFromLevel(user?.level ?? 1).name,
        totalXp: user?.xp ?? 0,
        totalEvolutionPoints: user?.evolutionPoints ?? 0,
        motivation: {
          en: `AMAZING! You conquered ${topic.title}!`,
          kn: `ಅದ್ಭುತ! ನೀವು ${topic.title} ಗೆದ್ದಿರಿ!`,
          subEn: `Your Monster gained ${completion.xpAwarded} XP and ${completion.evolutionPoints} evolution points.`,
          subKn: `ನಿಮ್ಮ ಮಾನ್ಸ್ಟರ್ ${completion.xpAwarded} XP ಮತ್ತು ${completion.evolutionPoints} ವಿಕಾಸ ಅಂಕಗಳನ್ನು ಪಡೆಯಿತು.`,
        },
      },
      language: this.publicLanguage(language),
      userId,
    };
  }
}
