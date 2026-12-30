import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SubmissionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { GamificationService } from '../gamification/gamification.service';
import { rankFromLevel } from '../common/xp';
import { AnswerDto, LessonRunDto, MasteryAttemptDto, ProblemSubmitDto, ReadingCheckDto } from './mastery.dto';
import {
  Flags,
  STAGE_FLAG,
  STAGE_LABEL,
  STAGE_LOCK_MESSAGE,
  STAGE_ORDER,
  Stage,
  TOPIC_LOCK_MESSAGE,
  assertLevelUnlocked,
  hashSeed,
  missingStages,
  sameOutput,
  seededShuffle,
  stageStates,
} from './mastery.shared';

const STATUS_ENUM: Record<string, SubmissionStatus> = {
  ACCEPTED: SubmissionStatus.ACCEPTED,
  WRONG_ANSWER: SubmissionStatus.WRONG_ANSWER,
  TIME_LIMIT_EXCEEDED: SubmissionStatus.TIME_LIMIT_EXCEEDED,
  MEMORY_LIMIT_EXCEEDED: SubmissionStatus.MEMORY_LIMIT_EXCEEDED,
  RUNTIME_ERROR: SubmissionStatus.RUNTIME_ERROR,
  COMPILE_ERROR: SubmissionStatus.COMPILE_ERROR,
  INTERNAL_ERROR: SubmissionStatus.INTERNAL_ERROR,
};

type Lang = 'en' | 'kn';

const FILLER_FALSE: Record<Lang, string[]> = {
  en: [
    'Python repeats every instruction twice to make sure it works.',
    'The order in which instructions are written never changes the result.',
    'A program never needs to check its input to be correct.',
  ],
  kn: [
    'ಕೆಲಸ ಸರಿಯಾಗುತ್ತದೆ ಎಂದು ಖಚಿತಪಡಿಸಲು Python ಪ್ರತಿ ಸೂಚನೆಯನ್ನು ಎರಡು ಬಾರಿ ಓಡಿಸುತ್ತದೆ.',
    'ಸೂಚನೆಗಳನ್ನು ಬರೆದ ಕ್ರಮ ಫಲಿತಾಂಶವನ್ನು ಎಂದೂ ಬದಲಿಸುವುದಿಲ್ಲ.',
    'ಪ್ರೋಗ್ರಾಂ ಸರಿಯಾಗಿರಲು ಇನ್‌ಪುಟ್ ಪರಿಶೀಲಿಸುವ ಅಗತ್ಯವೇ ಇಲ್ಲ.',
  ],
};

@Injectable()
export class MasteryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly judge: JudgeService,
    private readonly gamification: GamificationService,
  ) {}

  // ------------------------------------------------------------------ helpers

  private flags(p: any): Flags {
    return {
      readDone: !!p.readDone,
      visualDone: !!p.visualDone,
      codeDone: !!p.codeDone,
      teacherDone: !!p.teacherDone,
      independentPassed: !!p.independentPassed,
      logicPassed: !!p.logicPassed,
      masteryPassed: !!p.masteryPassed,
    };
  }

  private content(topic: any): any {
    return (topic.content || {}) as any;
  }

  private remediationRequired(p: any): boolean {
    if (!p || p.masteryPassed || !p.masteryAttempts || !p.lastMasteryAt) return false;
    if (!p.remediatedAt) return true;
    return new Date(p.remediatedAt).getTime() < new Date(p.lastMasteryAt).getTime();
  }

  private progressView(p: any) {
    return {
      ...this.flags(p),
      readAttempts: p.readAttempts,
      visualAttempts: p.visualAttempts,
      teacherAttempts: p.teacherAttempts,
      masteryAttempts: p.masteryAttempts,
      bestMasteryScore: p.bestMasteryScore,
      remediationRequired: this.remediationRequired(p),
    };
  }

  private async ensureProgress(userId: string, topic: any) {
    return this.prisma.masteryProgress.upsert({
      where: { userId_topicId: { userId, topicId: topic.id } },
      create: { id: randomUUID(), userId, levelId: topic.levelId, topicId: topic.id },
      update: {},
    });
  }

  /**
   * Loads a topic and enforces both the level lock and strict one-topic-at-a-time order.
   * Every stage endpoint goes through this, so direct API calls cannot skip ahead.
   */
  private async resolveTopic(userId: string, slug: string) {
    const topic: any = await this.prisma.masteryTopic.findUnique({ where: { slug }, include: { level: true, module: true } });
    if (!topic || !topic.published || !topic.level?.published) throw new NotFoundException('Topic not found');
    await assertLevelUnlocked(this.prisma as any, userId, topic.level);

    const completion = await this.prisma.masteryTopicCompletion.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
    if (!completion) {
      const earlier = await this.prisma.masteryTopic.findMany({
        where: { levelId: topic.levelId, published: true, order: { lt: topic.order } },
        select: { id: true },
      });
      if (earlier.length) {
        const done = await this.prisma.masteryTopicCompletion.count({ where: { userId, topicId: { in: earlier.map((e) => e.id) } } });
        if (done < earlier.length) throw new ForbiddenException({ code: 'TOPIC_LOCKED', message: TOPIC_LOCK_MESSAGE });
      }
    }
    const progress = await this.ensureProgress(userId, topic);
    return { topic, level: topic.level, module: topic.module, completion, progress, flags: this.flags(progress) };
  }

  private async resolveProblem(userId: string, slug: string, problemSlug: string) {
    const ctx = await this.resolveTopic(userId, slug);
    const problem = await this.prisma.masteryProblem.findFirst({
      where: { topicId: ctx.topic.id, slug: problemSlug, published: true },
      include: { testCases: { orderBy: { order: 'asc' } } },
    });
    if (!problem) throw new NotFoundException('Problem not found in this topic');
    if (problem.testCases.length === 0) throw new BadRequestException('This problem has no tests configured');

    const isIndependent = problem.kind === 'INDEPENDENT';
    const allowedBefore = isIndependent ? ctx.flags.teacherDone : ctx.flags.independentPassed;
    if (!allowedBefore) {
      throw new ForbiddenException({
        code: 'STAGE_LOCKED',
        stage: isIndependent ? 'independent' : 'logic',
        message: STAGE_LOCK_MESSAGE,
      });
    }
    return { ...ctx, problem };
  }

  private overallStatus(results: { status: string }[]): string {
    if (results.some((r) => r.status === 'COMPILE_ERROR')) return 'COMPILE_ERROR';
    const firstBad = results.find((r) => r.status !== 'ACCEPTED' && r.status !== 'INTERNAL_ERROR');
    if (firstBad) return firstBad.status;
    if (results.some((r) => r.status === 'INTERNAL_ERROR')) return 'INTERNAL_ERROR';
    return 'ACCEPTED';
  }

  // ------------------------------------------------------------------ reading check (derived from each topic's own rules & mistakes)

  private readingCheck(topic: any, lang: Lang) {
    const reading = this.content(topic).reading || {};
    const side = reading[lang] || reading.en || {};
    const rules: string[] = Array.isArray(side.rules) ? side.rules.filter(Boolean) : [];
    const mistakes: string[] = Array.isArray(side.mistakes) ? side.mistakes.filter(Boolean) : [];
    if (rules.length === 0 || mistakes.length === 0) return [] as { question: string; options: string[]; answerIndex: number; explain: string }[];
    const title = lang === 'kn' ? topic.titleKn || topic.title : topic.title;
    const questions: { question: string; options: string[]; answerIndex: number; explain: string }[] = [];

    // Q1 — recognise the true rule among common mistakes and false statements.
    const wrongOne = mistakes.slice(0, 3);
    while (wrongOne.length < 3) wrongOne.push(FILLER_FALSE[lang][wrongOne.length % 3]);
    const q1 = seededShuffle(
      [{ text: rules[0], ok: true }, ...wrongOne.map((t) => ({ text: t, ok: false }))],
      hashSeed(`${topic.slug}:${lang}:q1`),
    );
    questions.push({
      question: lang === 'kn' ? `"${title}" ಕುರಿತು ಯಾವ ಹೇಳಿಕೆ ನಿಜ?` : `Which statement about ${title} is TRUE?`,
      options: q1.map((o) => o.text),
      answerIndex: q1.findIndex((o) => o.ok),
      explain: lang === 'kn' ? `ಸರಿಯಾದ ನಿಯಮ: ${rules[0]}` : `The correct rule is: ${rules[0]}`,
    });

    // Q2 — recognise the mistake to avoid among real rules of this topic.
    const wrongTwo = Array.from(new Set(rules)).filter((t) => t !== mistakes[0]).slice(0, 3);
    const q2 = seededShuffle(
      [{ text: mistakes[0], ok: true }, ...wrongTwo.map((t) => ({ text: t, ok: false }))],
      hashSeed(`${topic.slug}:${lang}:q2`),
    );
    questions.push({
      question:
        lang === 'kn'
          ? `"${title}" ಕಲಿಯುವಾಗ ಯಾವುದನ್ನು ತಪ್ಪಿಸಬೇಕು?`
          : `Which of these should you AVOID when working with ${title}?`,
      options: q2.map((o) => o.text),
      answerIndex: q2.findIndex((o) => o.ok),
      explain: lang === 'kn' ? `ತಪ್ಪಿಸಬೇಕಾದದ್ದು: ${mistakes[0]}` : `This is a common mistake to avoid: ${mistakes[0]}`,
    });
    return questions;
  }

  // ------------------------------------------------------------------ overview

  async overview(userId: string) {
    const levels = await this.prisma.masteryLevel.findMany({
      where: { published: true },
      orderBy: { order: 'asc' },
      include: {
        modules: { orderBy: { order: 'asc' } },
        topics: {
          where: { published: true },
          orderBy: { order: 'asc' },
          select: {
            id: true, slug: true, order: true, title: true, titleKn: true, summary: true, summaryKn: true,
            minutes: true, xpReward: true, evolutionPoints: true, moduleId: true,
          },
        },
        exam: true,
      },
    });

    const [completions, attempts, levelComps, progressRows, user] = await Promise.all([
      this.prisma.masteryTopicCompletion.findMany({
        where: { userId },
        select: { topicId: true, levelId: true, masteryScore: true, completedAt: true, badgeKey: true, xpAwarded: true },
      }),
      this.prisma.masteryExamAttempt.findMany({
        where: { userId },
        orderBy: { startedAt: 'desc' },
        select: { id: true, levelId: true, status: true, score: true, earned: true, totalPoints: true, passed: true, violations: true, startedAt: true, submittedAt: true, durationSeconds: true },
      }),
      this.prisma.masteryLevelCompletion.findMany({ where: { userId } }),
      this.prisma.masteryProgress.findMany({ where: { userId } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { name: true, xp: true, level: true, evolutionPoints: true } }),
    ]);

    const compByTopic = new Map(completions.map((c) => [c.topicId, c]));
    const progByTopic = new Map(progressRows.map((p) => [p.topicId, p]));
    const levelCompByLevel = new Map(levelComps.map((c) => [c.levelId, c]));
    const titleBySlug = new Map<string, string>();

    let previousLevelDone = true;
    let totalTopics = 0;
    let totalDone = 0;
    let current: { levelKey: string; topicSlug: string; title: string } | null = null;

    const outLevels = levels.map((lv) => {
      const unlocked = previousLevelDone;
      const lvComp = levelCompByLevel.get(lv.id);
      let firstOpen: string | null = null;
      let completedTopics = 0;

      const topicViews = lv.topics.map((t) => {
        const comp = compByTopic.get(t.id);
        const prog = progByTopic.get(t.id);
        const flags = prog ? this.flags(prog) : null;
        const stageDone = flags ? STAGE_ORDER.filter((s) => flags[STAGE_FLAG[s] as keyof Flags]).length : 0;
        titleBySlug.set(t.slug, t.title);
        totalTopics += 1;
        if (comp) {
          completedTopics += 1;
          totalDone += 1;
        }
        let status: 'COMPLETED' | 'CURRENT' | 'LOCKED';
        if (comp) status = 'COMPLETED';
        else if (unlocked && !firstOpen) {
          status = 'CURRENT';
          firstOpen = t.slug;
          if (!current) current = { levelKey: lv.key, topicSlug: t.slug, title: t.title };
        } else status = 'LOCKED';
        return {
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
          stageDone,
          stages: STAGE_ORDER.length,
          stage: flags ? STAGE_ORDER.find((s) => !flags[STAGE_FLAG[s] as keyof Flags]) ?? null : 'read',
          bestMasteryScore: comp?.masteryScore ?? prog?.bestMasteryScore ?? 0,
          completedAt: comp?.completedAt ?? null,
        };
      });

      const allDone = lv.topics.length > 0 && completedTopics === lv.topics.length;
      const submitted = attempts.filter((a) => a.levelId === lv.id && a.status === 'SUBMITTED');
      const bestAttempt = submitted.filter((a) => a.passed).sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0] || null;
      const lastAttempt = submitted[0] || null;
      let status: 'LOCKED' | 'IN_PROGRESS' | 'EXAM_READY' | 'COMPLETED';
      if (!unlocked) status = 'LOCKED';
      else if (lvComp) status = 'COMPLETED';
      else if (allDone) status = 'EXAM_READY';
      else status = 'IN_PROGRESS';

      const modules = lv.modules.map((m) => ({
        id: m.id,
        order: m.order,
        title: m.title,
        titleKn: m.titleKn,
        description: m.description,
        topics: topicViews.filter((t) => t.moduleId === m.id),
      }));

      previousLevelDone = unlocked && !!lvComp;

      return {
        id: lv.id,
        key: lv.key,
        order: lv.order,
        title: lv.title,
        titleKn: lv.titleKn,
        tagline: lv.tagline,
        description: lv.description,
        descriptionKn: lv.descriptionKn,
        color: lv.color,
        color2: lv.color2,
        icon: lv.icon,
        xpReward: lv.xpReward,
        evolutionStage: lv.evolutionStage,
        status,
        unlocked,
        percent: lv.topics.length ? Math.round((completedTopics / lv.topics.length) * 100) : 0,
        completedTopics,
        totalTopics: lv.topics.length,
        totalMinutes: lv.topics.reduce((n, t) => n + (t.minutes || 0), 0),
        modules,
        exam: lv.exam
          ? {
              available: unlocked && allDone,
              passed: !!lvComp,
              score: lvComp?.score ?? bestAttempt?.score ?? null,
              attempts: submitted.length,
              lastAttempt: lastAttempt
                ? { id: lastAttempt.id, score: lastAttempt.score, passed: lastAttempt.passed, submittedAt: lastAttempt.submittedAt }
                : null,
              title: lv.exam.title,
              titleKn: lv.exam.titleKn,
              description: lv.exam.description,
              durationMinutes: lv.exam.durationMinutes,
              passPercent: lv.exam.passPercent,
              maxViolations: lv.exam.maxViolations,
              violationPolicy: lv.exam.violationPolicy,
              questionCount: Array.isArray(lv.exam.questions) ? (lv.exam.questions as any[]).length : 0,
            }
          : null,
      };
    });

    const recent = completions
      .slice()
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, 6)
      .map((c) => ({ topicId: c.topicId, masteryScore: c.masteryScore, completedAt: c.completedAt, badgeKey: c.badgeKey, xpAwarded: c.xpAwarded }));

    const avgMastery = completions.length ? Math.round(completions.reduce((n, c) => n + c.masteryScore, 0) / completions.length) : 0;

    return {
      user: {
        name: user?.name ?? null,
        xp: user?.xp ?? 0,
        level: user?.level ?? 1,
        rank: user ? rankFromLevel(user.level).name : null,
        evolutionPoints: user?.evolutionPoints ?? 0,
      },
      totals: {
        completedTopics: totalDone,
        totalTopics,
        levelsCompleted: levelComps.length,
        totalLevels: levels.length,
        badges: completions.length,
        averageMastery: avgMastery,
      },
      current,
      levels: outLevels,
      recent,
    };
  }

  async progress(userId: string) {
    const data = await this.overview(userId);
    return { ...data, recentCompletions: data.recent };
  }

  // ------------------------------------------------------------------ topic + stage access

  async topicView(userId: string, slug: string) {
    const { topic, level, module, completion, progress, flags } = await this.resolveTopic(userId, slug);
    const states = stageStates(flags);

    const problems = await this.prisma.masteryProblem.findMany({
      where: { topicId: topic.id, published: true },
      orderBy: [{ kind: 'asc' }, { order: 'asc' }],
      select: { slug: true, title: true, titleKn: true, kind: true, order: true, difficulty: true, xpReward: true },
    });
    const accepted = await this.prisma.masterySubmission.findMany({
      where: { userId, status: SubmissionStatus.ACCEPTED, problem: { topicId: topic.id } },
      select: { problemId: true },
      distinct: ['problemId'],
    });
    const solvedProblems = await this.prisma.masteryProblem.findMany({
      where: { id: { in: accepted.map((a) => a.problemId) } },
      select: { slug: true },
    });
    const solvedSet = new Set(solvedProblems.map((p) => p.slug));

    const totalTopics = await this.prisma.masteryTopic.count({ where: { levelId: level.id, published: true } });
    const completedInLevel = await this.prisma.masteryTopicCompletion.count({ where: { userId, levelId: level.id } });
    const activeStage = STAGE_ORDER.find((s) => states[s] !== 'DONE') ?? null;

    return {
      slug: topic.slug,
      order: topic.order,
      title: topic.title,
      titleKn: topic.titleKn,
      summary: topic.summary,
      summaryKn: topic.summaryKn,
      minutes: topic.minutes,
      xpReward: topic.xpReward,
      evolutionPoints: topic.evolutionPoints,
      level: {
        id: level.id,
        key: level.key,
        order: level.order,
        title: level.title,
        titleKn: level.titleKn,
        color: level.color,
        color2: level.color2,
        evolutionStage: level.evolutionStage,
        icon: level.icon,
      },
      module: module ? { id: module.id, order: module.order, title: module.title, titleKn: module.titleKn } : null,
      progress: this.progressView(progress),
      stages: STAGE_ORDER.map((s) => ({ stage: s, label: STAGE_LABEL[s], status: states[s] })),
      activeStage,
      completed: !!completion,
      completion: completion ? { masteryScore: completion.masteryScore, completedAt: completion.completedAt, badgeKey: completion.badgeKey } : null,
      problems: problems.map((p) => ({ ...p, solved: solvedSet.has(p.slug) })),
      position: { completedInLevel, totalTopics },
      examUnlocked: completedInLevel >= totalTopics && totalTopics > 0,
    };
  }

  async getStage(userId: string, slug: string, stage: string, langInput?: string) {
    const stageName = (stage || '').toLowerCase() as Stage;
    if (!STAGE_ORDER.includes(stageName)) throw new NotFoundException('Unknown learning stage');
    const lang: Lang = langInput === 'kn' ? 'kn' : 'en';
    const { topic, progress, flags, completion } = await this.resolveTopic(userId, slug);
    const states = stageStates(flags);
    if (states[stageName] === 'LOCKED') {
      throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: stageName, message: STAGE_LOCK_MESSAGE });
    }
    const c = this.content(topic);
    const base = { stage: stageName, status: states[stageName], completed: !!completion, progress: this.progressView(progress) };

    switch (stageName) {
      case 'read': {
        const questions = this.readingCheck(topic, lang).map((q, index) => ({ index, question: q.question, options: q.options }));
        return { ...base, reading: c.reading || null, check: { questions, required: questions.length } };
      }
      case 'visual': {
        const v = c.visual || {};
        return {
          ...base,
          visual: {
            type: v.type,
            title: v.title,
            titleKn: v.titleKn,
            steps: v.steps || [],
            check: v.check ? { question: v.check.question, options: v.check.options, optionsKn: v.check.optionsKn } : null,
          },
        };
      }
      case 'code': {
        const cd = c.code || {};
        return {
          ...base,
          code: {
            syntax: cd.syntax,
            code: cd.code,
            stdin: cd.stdin ?? '',
            output: cd.output,
            explain: cd.explain || [],
            execution: cd.execution || [],
            mistakes: cd.mistakes || [],
            debug: cd.debug,
            tryIt: cd.tryIt,
          },
        };
      }
      case 'teacher': {
        const t = c.teacher || {};
        return {
          ...base,
          teacher: {
            problem: t.problem,
            inputExample: t.inputExample,
            outputExample: t.outputExample,
            thinking: t.thinking || [],
            code: t.code,
            stdin: t.stdin ?? '',
            expected: t.expected,
            explain: t.explain || [],
            verify: t.verify,
            why: t.why,
            check: t.check ? { question: t.check.question, options: t.check.options, optionsKn: t.check.optionsKn } : null,
          },
        };
      }
      case 'independent':
      case 'logic': {
        const kind = stageName === 'independent' ? 'INDEPENDENT' : 'LOGIC';
        const problems = await this.problemsFor(userId, topic.id, kind as any);
        return { ...base, problems };
      }
      case 'mastery': {
        const m = c.mastery || {};
        const questions = (m.questions || []).map((q: any) => ({ kind: q.kind, prompt: q.prompt, options: q.options }));
        return {
          ...base,
          passPercent: m.passPercent ?? 80,
          questions,
          attempts: progress.masteryAttempts,
          bestScore: progress.bestMasteryScore,
          remediationRequired: this.remediationRequired(progress),
        };
      }
      default:
        throw new NotFoundException('Unknown learning stage');
    }
  }

  private async problemsFor(userId: string, topicId: string, kind: 'INDEPENDENT' | 'LOGIC') {
    const problems = await this.prisma.masteryProblem.findMany({
      where: { topicId, published: true, kind },
      orderBy: { order: 'asc' },
    });
    const accepted = await this.prisma.masterySubmission.findMany({
      where: { userId, status: SubmissionStatus.ACCEPTED, problemId: { in: problems.map((p) => p.id) } },
      select: { problemId: true },
      distinct: ['problemId'],
    });
    const solved = new Set(accepted.map((a) => a.problemId));
    return problems.map((p) => ({
      slug: p.slug, title: p.title, titleKn: p.titleKn, kind: p.kind, order: p.order, difficulty: p.difficulty,
      xpReward: p.xpReward, statement: p.statement, statementKn: p.statementKn, inputFormat: p.inputFormat,
      outputFormat: p.outputFormat, constraints: p.constraints, examples: p.examples, hints: p.hints,
      starterCode: p.starterCode, solved: solved.has(p.id),
    }));
  }

  // ------------------------------------------------------------------ stage submissions

  async submitReading(userId: string, slug: string, dto: ReadingCheckDto) {
    const lang: Lang = dto.lang === 'kn' ? 'kn' : 'en';
    const { topic, flags } = await this.resolveTopic(userId, slug);
    const states = stageStates(flags);
    if (states.read === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'read', message: STAGE_LOCK_MESSAGE });
    const check = this.readingCheck(topic, lang);
    if (!check.length) throw new BadRequestException('This topic has no reading check configured');
    const answers = Array.isArray(dto.answers) ? dto.answers : [];
    const results = check.map((q, i) => {
      const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
      return {
        index: i,
        question: q.question,
        options: q.options,
        yourAnswer: chosen,
        correct: chosen === q.answerIndex,
        correctAnswer: q.answerIndex,
        explain: q.explain,
      };
    });
    const correct = results.filter((r) => r.correct).length;
    const passed = correct === check.length;
    const progress = await this.prisma.masteryProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: { readAttempts: { increment: 1 }, ...(passed ? { readDone: true } : {}) },
    });
    return {
      passed,
      correct,
      total: check.length,
      results,
      progress: this.progressView(progress),
      message: passed
        ? 'Understanding check passed. The visual explanation is now unlocked.'
        : 'Read the rules and common mistakes again, then retry. Every question must be correct.',
    };
  }

  async submitVisual(userId: string, slug: string, dto: AnswerDto) {
    const { topic, progress, flags } = await this.resolveTopic(userId, slug);
    if (stageStates(flags).visual === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'visual', message: STAGE_LOCK_MESSAGE });
    const check = this.content(topic).visual?.check;
    if (!check) throw new BadRequestException('This topic has no visual check configured');
    const passed = dto.answer === check.answer;
    const updated = await this.prisma.masteryProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: { visualAttempts: { increment: 1 }, ...(passed ? { visualDone: true } : {}) },
    });
    return {
      passed,
      correctAnswer: check.answer,
      explain: check.explain,
      progress: this.progressView(updated),
      message: passed ? 'Visual check passed. Now learn how to write the code.' : 'Look at the steps again — replay the animation and retry.',
    };
  }

  async runLessonCode(userId: string, slug: string, dto: LessonRunDto) {
    const { topic, flags } = await this.resolveTopic(userId, slug);
    if (stageStates(flags).code === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'code', message: STAGE_LOCK_MESSAGE });
    const lesson = this.content(topic).code || {};
    const expected: string = lesson.output ?? '';
    const res: any = await this.judge.playground({ language: 'python', sourceCode: dto.code, stdin: dto.stdin ?? lesson.stdin ?? '' });
    const matched = res.status === 'OK' && sameOutput(res.stdout ?? '', expected);
    let progress: any = null;
    let codeDone = flags.codeDone;
    if (matched) {
      progress = await this.prisma.masteryProgress.update({
        where: { userId_topicId: { userId, topicId: topic.id } },
        data: { codeDone: true },
      });
      codeDone = true;
    }
    return {
      status: res.status,
      stdout: res.stdout ?? '',
      stderr: res.stderr ?? '',
      compileOutput: res.compileOutput ?? null,
      runtimeMs: res.runtimeMs ?? 0,
      expected,
      matched,
      codeDone,
      progress: progress ? this.progressView(progress) : undefined,
      message: matched
        ? 'Output matches the expected result exactly. The teacher example is now unlocked.'
        : res.status === 'OK'
          ? 'Your program ran, but the output is not exactly what this lesson expects. Compare it with “What output is produced”.'
          : res.message || 'Your program did not finish successfully. Read the error carefully.',
    };
  }

  async submitTeacher(userId: string, slug: string, dto: AnswerDto) {
    const { topic, flags } = await this.resolveTopic(userId, slug);
    if (stageStates(flags).teacher === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'teacher', message: STAGE_LOCK_MESSAGE });
    const check = this.content(topic).teacher?.check;
    if (!check) throw new BadRequestException('This topic has no teacher check configured');
    const passed = dto.answer === check.answer;
    const updated = await this.prisma.masteryProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: { teacherAttempts: { increment: 1 }, ...(passed ? { teacherDone: true } : {}) },
    });
    return {
      passed,
      correctAnswer: check.answer,
      explain: check.explain,
      progress: this.progressView(updated),
      message: passed ? 'You understood the teacher’s solution. Now solve a similar problem on your own.' : 'Re-read the thinking steps of the teacher and try again.',
    };
  }

  // ------------------------------------------------------------------ problems

  async runProblem(userId: string, slug: string, problemSlug: string, dto: ProblemSubmitDto) {
    const { problem } = await this.resolveProblem(userId, slug, problemSlug);
    const samples = problem.testCases.filter((t) => t.isSample);
    const tests = (samples.length ? samples : problem.testCases.slice(0, 2)).map((t) => ({ input: t.input, expected: t.expectedOutput }));
    let evaluation: any;
    try {
      evaluation = await this.judge.evaluateCode('python', dto.code, tests, { timeLimitMs: 4000, memoryLimitMb: 256 });
    } catch (err: any) {
      return { mode: 'run', status: 'INTERNAL_ERROR', passedTests: 0, totalTests: tests.length, results: [], message: `Execution error: ${err?.message || 'unknown'}` };
    }
    const results = evaluation.results.map((r: any, i: number) => ({
      index: i,
      status: r.status,
      passed: r.status === 'ACCEPTED',
      runtimeMs: r.runtimeMs,
      input: tests[i].input,
      expected: tests[i].expected,
      actual: r.stdout ?? '',
      stderr: (r.stderr || '').slice(0, 600),
    }));
    return {
      mode: 'run',
      status: this.overallStatus(results),
      passedTests: results.filter((r: any) => r.passed).length,
      totalTests: tests.length,
      results,
      compileOutput: evaluation.compileOutput ?? null,
      message: results.every((r: any) => r.passed) ? 'All sample tests passed. Submit to run the hidden tests.' : 'Some sample tests failed. Compare expected and actual output.',
    };
  }

  async submitProblem(userId: string, slug: string, problemSlug: string, dto: ProblemSubmitDto) {
    const { topic, progress, problem } = await this.resolveProblem(userId, slug, problemSlug);
    const tests = problem.testCases.map((t) => ({ input: t.input, expected: t.expectedOutput, isSample: t.isSample }));
    let evaluation: any;
    try {
      evaluation = await this.judge.evaluateCode('python', dto.code, tests.map(({ input, expected }) => ({ input, expected })), { timeLimitMs: 3000, memoryLimitMb: 256 });
    } catch (err: any) {
      return { mode: 'submit', accepted: false, status: 'INTERNAL_ERROR', passedTests: 0, totalTests: tests.length, results: [], message: `Execution error: ${err?.message || 'unknown'}` };
    }
    const status = this.overallStatus(evaluation.results);
    const accepted = status === 'ACCEPTED';
    const passedTests = evaluation.results.filter((r: any) => r.status === 'ACCEPTED').length;
    const firstFailure = evaluation.results.find((r: any) => r.status !== 'ACCEPTED');
    const errorMessage = evaluation.compileOutput || firstFailure?.stderr || (firstFailure ? `Failed: ${firstFailure.status}` : null);
    const integrity = dto.integrity ?? {};
    const pastesBlocked = Math.max(0, Number(integrity.pastesBlocked ?? 0) || 0);
    const bulkInsertions = Math.max(0, Number(integrity.bulkInsertions ?? 0) || 0);
    const flagged = pastesBlocked > 0 || bulkInsertions > 0;

    const results = evaluation.results.map((r: any, i: number) => ({
      index: i,
      hidden: !tests[i].isSample,
      status: r.status,
      passed: r.status === 'ACCEPTED',
      runtimeMs: r.runtimeMs,
      ...(tests[i].isSample
        ? { input: tests[i].input, expected: tests[i].expected, actual: (r.stdout ?? '').slice(0, 4000), stderr: (r.stderr || '').slice(0, 600) }
        : {}),
    }));

    const alreadyAccepted = await this.prisma.masterySubmission.count({
      where: { userId, problemId: problem.id, status: SubmissionStatus.ACCEPTED },
    });

    let submissionId: string | null = null;
    let xpAwarded = 0;
    let xpResult: any = null;
    if (dto.code && dto.code.trim()) {
      const submission = await this.prisma.masterySubmission.create({
        data: {
          id: randomUUID(),
          userId,
          problemId: problem.id,
          sourceCode: dto.code,
          status: STATUS_ENUM[status] ?? SubmissionStatus.INTERNAL_ERROR,
          passedTests,
          totalTests: tests.length,
          runtimeMs: evaluation.results.reduce((max: number, r: any) => Math.max(max, r.runtimeMs || 0), 0) || null,
          errorMessage: errorMessage ? String(errorMessage).slice(0, 2000) : null,
          results: {
            tests: results,
            integrity: { pastesBlocked, bulkInsertions, focusLost: Number(integrity.focusLost ?? 0) || 0, elapsedMs: Number(integrity.elapsedMs ?? 0) || 0, flagged },
          } as any,
        },
      });
      submissionId = submission.id;
    }

    let updated: any = progress;
    if (accepted) {
      const data: any = {};
      if (problem.kind === 'INDEPENDENT') data.independentPassed = true;
      if (Object.keys(data).length) {
        updated = await this.prisma.masteryProgress.update({ where: { userId_topicId: { userId, topicId: topic.id } }, data });
      }
      if (problem.kind === 'LOGIC') {
        const logicProblems = await this.prisma.masteryProblem.findMany({ where: { topicId: topic.id, kind: 'LOGIC', published: true }, select: { id: true } });
        const logicAccepted = await this.prisma.masterySubmission.findMany({
          where: { userId, status: SubmissionStatus.ACCEPTED, problemId: { in: logicProblems.map((p) => p.id) } },
          select: { problemId: true },
          distinct: ['problemId'],
        });
        if (logicProblems.length > 0 && logicAccepted.length >= logicProblems.length) {
          updated = await this.prisma.masteryProgress.update({ where: { userId_topicId: { userId, topicId: topic.id } }, data: { logicPassed: true } });
        }
      }
      if (alreadyAccepted === 0) {
        xpAwarded = problem.xpReward;
        try {
          xpResult = await this.gamification.awardXp(userId, xpAwarded, `Solved: ${problem.title}`, 'MASTERY_PROBLEM', problem.id);
        } catch {
          xpAwarded = 0;
        }
      }
    }

    const [logicTotal, logicSolvedRows, allProblems] = await Promise.all([
      this.prisma.masteryProblem.count({ where: { topicId: topic.id, kind: { in: ['INDEPENDENT', 'LOGIC'] }, published: true } }),
      this.prisma.masterySubmission.findMany({
        where: { userId, status: SubmissionStatus.ACCEPTED, problem: { topicId: topic.id } },
        select: { problemId: true },
        distinct: ['problemId'],
      }),
      this.prisma.masteryProblem.findMany({ where: { topicId: topic.id, kind: { in: ['INDEPENDENT', 'LOGIC'] }, published: true }, select: { id: true, kind: true } }),
    ]);
    const solvedIds = new Set(logicSolvedRows.map((s) => s.problemId));
    const logicTotalOnly = allProblems.filter((p) => p.kind === 'LOGIC').length;
    const logicSolved = allProblems.filter((p) => p.kind === 'LOGIC' && solvedIds.has(p.id)).length;

    const flags = this.flags(updated);
    let feedback: any = null;
    if (!accepted) {
      const hiddenOnlyFailure = results.some((r: any) => r.hidden && !r.passed) && results.filter((r: any) => !r.hidden).every((r: any) => r.passed);
      let summary: string;
      if (status === 'COMPILE_ERROR' || status === 'RUNTIME_ERROR') summary = 'Your program stopped with an error. Read the message below: it names the line and the reason.';
      else if (status === 'TIME_LIMIT_EXCEEDED') summary = 'Your program was too slow. Check for a loop that never ends.';
      else if (hiddenOnlyFailure) summary = 'Your code passes the visible samples but fails on hidden tests. Check edge cases allowed by the constraints (zero, negative numbers, single element, spaces).';
      else summary = 'Your output does not match the expected output on at least one sample. Trace your logic with the failing input by hand.';
      feedback = { summary, error: errorMessage ? String(errorMessage).slice(0, 800) : null, tips: problem.hints || [] };
    }

    return {
      mode: 'submit',
      submissionId,
      accepted,
      status,
      passedTests,
      totalTests: tests.length,
      results,
      compileOutput: evaluation.compileOutput ?? null,
      flagged,
      integrity: { pastesBlocked, bulkInsertions },
      xpAwarded,
      newXp: xpResult?.xp ?? null,
      progress: this.progressView(updated),
      solvedCount: solvedIds.size,
      totalProblems: allProblems.length,
      logicSolved,
      logicTotal: logicTotalOnly,
      canMastery: stageStates(flags).mastery !== 'LOCKED',
      feedback,
    };
  }

  // ------------------------------------------------------------------ mastery test

  async attemptMastery(userId: string, slug: string, dto: MasteryAttemptDto) {
    const { topic, progress, flags } = await this.resolveTopic(userId, slug);
    if (stageStates(flags).mastery === 'LOCKED') throw new ForbiddenException({ code: 'STAGE_LOCKED', stage: 'mastery', message: STAGE_LOCK_MESSAGE });
    if (this.remediationRequired(progress)) {
      throw new ConflictException({
        code: 'REMEDIATION_REQUIRED',
        message: 'Review the weak concepts from your last attempt before trying the mastery test again.',
      });
    }
    const quiz = this.content(topic).mastery || {};
    const questions: any[] = quiz.questions || [];
    if (!questions.length) throw new BadRequestException('This topic has no mastery test configured');
    const passPercent: number = quiz.passPercent ?? 80;
    const answers = Array.isArray(dto.answers) ? dto.answers : [];

    const results = questions.map((q, i) => {
      const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
      const correct = chosen === q.answer;
      return {
        index: i,
        kind: q.kind,
        prompt: q.prompt,
        options: q.options,
        yourAnswer: chosen,
        correctAnswer: q.answer,
        correct,
        explain: q.explain,
        tag: q.tag,
      };
    });
    const correct = results.filter((r) => r.correct).length;
    const percent = Math.round((correct / questions.length) * 100);
    const passed = percent >= passPercent;
    const now = new Date();
    const updated = await this.prisma.masteryProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: {
        masteryAttempts: { increment: 1 },
        lastMasteryAt: now,
        bestMasteryScore: Math.max(progress.bestMasteryScore, percent),
        ...(passed ? { masteryPassed: true } : {}),
      },
    });
    const weakTags = Array.from(new Set(results.filter((r) => !r.correct).map((r) => r.tag).filter(Boolean))) as string[];
    const reading = this.content(topic).reading?.en || {};
    return {
      passed,
      score: percent,
      correct,
      total: questions.length,
      passPercent,
      bestScore: updated.bestMasteryScore,
      attempts: updated.masteryAttempts,
      results,
      weakTags,
      remediation: passed
        ? null
        : {
            required: true,
            message: `You scored ${percent}%. You need ${passPercent}% to pass. Review the weak concepts below, then retry.`,
            weakTags,
            review: { rules: reading.rules || [], mistakes: reading.mistakes || [] },
          },
      progress: this.progressView(updated),
      message: passed ? 'Mastery test passed. Complete the topic to claim your reward.' : 'Not yet. Study the explanations and retry after the review.',
    };
  }

  async acknowledgeRemediation(userId: string, slug: string) {
    const { topic, progress } = await this.resolveTopic(userId, slug);
    if (progress.masteryPassed) return { acknowledged: true, alreadyPassed: true, progress: this.progressView(progress) };
    if (!progress.masteryAttempts) throw new ConflictException({ code: 'NO_ATTEMPT', message: 'Take the mastery test first.' });
    const updated = await this.prisma.masteryProgress.update({
      where: { userId_topicId: { userId, topicId: topic.id } },
      data: { remediatedAt: new Date() },
    });
    const reading = this.content(topic).reading?.en || {};
    return {
      acknowledged: true,
      review: { analogy: reading.analogy, example: reading.example, rules: reading.rules || [], mistakes: reading.mistakes || [] },
      progress: this.progressView(updated),
    };
  }

  // ------------------------------------------------------------------ completion

  async completeTopic(userId: string, slug: string) {
    const { topic, level, completion, progress, flags } = await this.resolveTopic(userId, slug);
    if (completion) return this.rewardPayload(userId, topic, level, completion, true);

    const missing = missingStages(flags);
    if (missing.length) {
      throw new ConflictException({
        code: 'TOPIC_NOT_FINISHED',
        message: 'Every learning stage must be completed before this topic can be finished.',
        missingStages: missing,
      });
    }

    let created: any;
    try {
      created = await this.prisma.$transaction(async (tx) => {
        const c = await tx.masteryTopicCompletion.create({
          data: {
            id: randomUUID(),
            userId,
            levelId: level.id,
            topicId: topic.id,
            badgeKey: `pybadge--${topic.slug}`,
            xpAwarded: topic.xpReward,
            evolutionPoints: topic.evolutionPoints,
            masteryScore: progress.bestMasteryScore,
          },
        });
        await tx.masteryProgress.update({ where: { userId_topicId: { userId, topicId: topic.id } }, data: { completedAt: new Date() } });
        return c;
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        const existing = await this.prisma.masteryTopicCompletion.findUnique({ where: { userId_topicId: { userId, topicId: topic.id } } });
        if (existing) return this.rewardPayload(userId, topic, level, existing, true);
      }
      throw err;
    }

    await this.prisma.user.update({ where: { id: userId }, data: { evolutionPoints: { increment: topic.evolutionPoints } } });
    const xpResult = await this.gamification.awardXp(userId, topic.xpReward, `Python Mastery: completed ${topic.title}`, 'MASTERY_TOPIC', topic.id, { lessons: 1 });
    return this.rewardPayload(userId, topic, level, created, false, xpResult);
  }

  private async rewardPayload(userId: string, topic: any, level: any, completion: any, alreadyCompleted: boolean, xpResultIn?: any) {
    const [totalTopics, completedTopics, nextTopic, freshUser, quizQuestions] = await Promise.all([
      this.prisma.masteryTopic.count({ where: { levelId: level.id, published: true } }),
      this.prisma.masteryTopicCompletion.count({ where: { userId, levelId: level.id } }),
      this.prisma.masteryTopic.findFirst({ where: { levelId: level.id, published: true, order: { gt: topic.order } }, orderBy: { order: 'asc' }, select: { slug: true, title: true, titleKn: true, order: true } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { name: true, xp: true, level: true, evolutionPoints: true } }),
      Promise.resolve(this.content(topic).mastery?.questions || []),
    ]);
    const examUnlocked = completedTopics >= totalTopics && totalTopics > 0;
    const exam = examUnlocked ? await this.prisma.masteryExam.findUnique({ where: { levelId: level.id } }) : null;
    const skills = Array.from(new Set((quizQuestions as any[]).map((q) => q.tag).filter(Boolean)));
    const xpResult = alreadyCompleted ? null : xpResultIn ?? null;
    return {
      completed: true,
      alreadyCompleted,
      topic: { slug: topic.slug, title: topic.title, titleKn: topic.titleKn, order: topic.order },
      level: {
        key: level.key, order: level.order, title: level.title, titleKn: level.titleKn, color: level.color, color2: level.color2,
        evolutionStage: level.evolutionStage, icon: level.icon,
      },
      badgeKey: completion.badgeKey,
      xpAwarded: alreadyCompleted ? 0 : topic.xpReward,
      evolutionPoints: alreadyCompleted ? 0 : topic.evolutionPoints,
      masteryScore: completion.masteryScore,
      user: {
        xp: freshUser?.xp ?? 0,
        level: freshUser?.level ?? 1,
        rank: freshUser ? rankFromLevel(freshUser.level).name : null,
        evolutionPoints: freshUser?.evolutionPoints ?? 0,
        leveledUp: !!xpResult?.leveledUp,
        unlockedAchievements: xpResult?.unlockedAchievements ?? [],
      },
      skills,
      completedTopicsInLevel: completedTopics,
      totalTopicsInLevel: totalTopics,
      percentInLevel: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
      nextTopic: nextTopic ? { slug: nextTopic.slug, title: nextTopic.title, titleKn: nextTopic.titleKn, order: nextTopic.order } : null,
      examUnlocked,
      exam: exam && examUnlocked ? { title: exam.title, titleKn: exam.titleKn, durationMinutes: exam.durationMinutes, passPercent: exam.passPercent, questionCount: Array.isArray(exam.questions) ? (exam.questions as any[]).length : 0 } : null,
      message: examUnlocked
        ? `All ${totalTopics} topics of ${level.title} are complete. The final exam is unlocked!`
        : nextTopic
          ? `Topic complete. ${nextTopic.title} is now unlocked.`
          : 'Topic complete.',
    };
  }
}
