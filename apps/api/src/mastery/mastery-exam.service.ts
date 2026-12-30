import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { GamificationService } from '../gamification/gamification.service';
import { rankFromLevel } from '../common/xp';
import { ExamEventDto, ExamSubmitDto } from './mastery.dto';
import { assertLevelUnlocked, hashSeed, seededShuffle } from './mastery.shared';

type LayoutItem = { qid: string; kind: string; variant: number; optionOrder: number[]; points: number; tag: string };
type GradedItem = { correct: boolean; earned: number; code?: { passed: boolean; passedTests: number; totalTests: number; message: string } | null };
type Layout = { items: LayoutItem[]; pausedAt?: number | null; pausedMs?: number; graded?: GradedItem[] };

const VIOLATION_TYPES = new Set(['TAB_HIDDEN', 'WINDOW_BLUR', 'FULLSCREEN_EXIT', 'PASTE_BLOCKED', 'COPY_BLOCKED']);
const STARTING_CODE = '# Read input with input() and print the required output\n';

@Injectable()
export class MasteryExamService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly judge: JudgeService,
    private readonly gamification: GamificationService,
  ) {}

  // ------------------------------------------------------------------ helpers

  private layoutOf(attempt: any): Layout {
    const raw: any = attempt.layout || {};
    return {
      items: Array.isArray(raw.items) ? raw.items : [],
      pausedAt: raw.pausedAt ?? null,
      pausedMs: raw.pausedMs ?? 0,
      graded: Array.isArray(raw.graded) ? raw.graded : undefined,
    };
  }

  private elapsedMs(attempt: any, layout: Layout): number {
    const now = Date.now();
    const started = new Date(attempt.startedAt).getTime();
    let paused = layout.pausedMs || 0;
    if (layout.pausedAt) paused += now - layout.pausedAt;
    return Math.max(0, now - started - paused);
  }

  private remainingSeconds(attempt: any, exam: any): number {
    const layout = this.layoutOf(attempt);
    const limit = (exam.durationMinutes || 30) * 60000;
    return Math.max(0, Math.round((limit - this.elapsedMs(attempt, layout)) / 1000));
  }

  private async loadAttempt(userId: string, attemptId: string) {
    const attempt: any = await this.prisma.masteryExamAttempt.findUnique({ where: { id: attemptId }, include: { exam: true } });
    if (!attempt || attempt.userId !== userId) throw new NotFoundException('Exam attempt not found');
    const level: any = await this.prisma.masteryLevel.findUnique({ where: { id: attempt.levelId } });
    return { attempt, exam: attempt.exam, level };
  }

  private questionById(exam: any, qid: string): any {
    const questions: any[] = Array.isArray(exam.questions) ? exam.questions : [];
    return questions.find((q) => q.id === qid);
  }

  /** The variant actually shown to the student for a layout item. */
  private resolvedQuestion(exam: any, item: LayoutItem): any {
    const q = this.questionById(exam, item.qid);
    if (!q) return null;
    if (item.kind !== 'CODE' && item.variant >= 0 && Array.isArray(q.variants) && q.variants[item.variant]) {
      const v = q.variants[item.variant];
      return { ...q, prompt: v.prompt ?? q.prompt, code: v.code ?? q.code, options: v.options ?? q.options, answer: v.answer, explain: v.explain ?? q.explain };
    }
    return q;
  }

  private publicQuestion(exam: any, item: LayoutItem, index: number) {
    const q = this.resolvedQuestion(exam, item);
    if (!q) return null;
    if (item.kind === 'CODE') {
      return {
        index,
        kind: 'CODE',
        points: item.points,
        prompt: q.prompt,
        statement: q.statement,
        inputFormat: q.inputFormat,
        outputFormat: q.outputFormat,
        constraints: q.constraints,
        examples: q.examples || [],
        hints: q.hints || [],
        starterCode: STARTING_CODE,
      };
    }
    const options = (q.options || []).map((_: string, i: number) => (q.options as string[])[item.optionOrder[i] ?? i]);
    return {
      index,
      kind: item.kind,
      points: item.points,
      prompt: q.prompt,
      ...(q.code ? { code: q.code } : {}),
      options,
    };
  }

  private attemptPayload(attempt: any, exam: any, level: any) {
    const layout = this.layoutOf(attempt);
    const saved: any[] = Array.isArray(attempt.answers) ? attempt.answers : layout.items.map(() => null);
    const questions = layout.items.map((it, i) => this.publicQuestion(exam, it, i)).filter(Boolean);
    return {
      attemptId: attempt.id,
      levelKey: level.key,
      levelTitle: level.title,
      title: exam.title,
      titleKn: exam.titleKn,
      description: exam.description,
      durationMinutes: exam.durationMinutes,
      passPercent: exam.passPercent,
      maxViolations: exam.maxViolations,
      violationPolicy: exam.violationPolicy,
      startedAt: attempt.startedAt,
      remainingSeconds: this.remainingSeconds(attempt, exam),
      violations: attempt.violations,
      maxViolationsReached: attempt.violations >= exam.maxViolations,
      paused: !!layout.pausedAt,
      totalPoints: attempt.totalPoints,
      questions,
      answers: layout.items.map((_, i) => (saved[i] === undefined ? null : saved[i])),
      integrity: {
        cameraRequired: false,
        cameraAvailable: false,
        note: 'Camera or microphone monitoring is never started automatically. This exam only records tab visibility, window focus, fullscreen changes and blocked paste/copy attempts.',
      },
    };
  }

  // ------------------------------------------------------------------ start / resume

  async start(userId: string, levelKey: string) {
    const level: any = await this.prisma.masteryLevel.findUnique({
      where: { key: levelKey },
      include: {
        exam: true,
        topics: { where: { published: true }, orderBy: { order: 'asc' }, select: { id: true, slug: true, title: true, order: true } },
      },
    });
    if (!level || !level.published) throw new NotFoundException('Level not found');
    await assertLevelUnlocked(this.prisma as any, userId, level);

    if (level.topics.length === 0) throw new BadRequestException('This level has no topics yet');
    const topicIds = level.topics.map((t: any) => t.id);
    const completed = await this.prisma.masteryTopicCompletion.count({ where: { userId, levelId: level.id, topicId: { in: topicIds } } });
    if (completed < level.topics.length) {
      throw new ForbiddenException({
        code: 'EXAM_LOCKED',
        message: 'Complete every topic in this level, including each topic mastery test, to unlock the final exam.',
        missingTopics: level.topics.length - completed,
      });
    }
    const exam: any = level.exam;
    if (!exam || !exam.published) throw new NotFoundException('No exam is published for this level');

    const passed = await this.prisma.masteryLevelCompletion.findUnique({ where: { userId_levelId: { userId, levelId: level.id } } });
    if (passed) throw new ConflictException({ code: 'EXAM_ALREADY_PASSED', message: 'You already passed this level final exam.', completion: { score: passed.score, completedAt: passed.completedAt } });

    // Resume an active, still-valid attempt.
    const existing: any = await this.prisma.masteryExamAttempt.findFirst({
      where: { userId, levelId: level.id, status: 'IN_PROGRESS' },
      orderBy: { startedAt: 'desc' },
    });
    if (existing) {
      if (this.remainingSeconds(existing, exam) > 0) return this.attemptPayload(existing, exam, level);
      await this.prisma.masteryExamAttempt.update({
        where: { id: existing.id },
        data: { status: 'SUBMITTED', submittedAt: new Date(), score: 0, earned: 0, passed: false, answers: Array.isArray(existing.answers) ? existing.answers : [] },
      });
    }

    const questions: any[] = Array.isArray(exam.questions) ? exam.questions : [];
    if (!questions.length) throw new BadRequestException('The exam has no questions configured');

    const attemptId = randomUUID();
    const order = seededShuffle(questions.map((_, i) => i), hashSeed(`${attemptId}:order`));
    const items: LayoutItem[] = order.map((qi) => {
      const q = questions[qi];
      const isCode = q.kind === 'CODE';
      const variants = Array.isArray(q.variants) ? q.variants.length : 0;
      const variant = !isCode && variants > 0 ? Math.floor(Math.random() * variants) : -1;
      const optionCount = isCode ? 0 : (q.options || []).length;
      const optionOrder = seededShuffle(optionCount ? Array.from({ length: optionCount }, (_, i) => i) : [], hashSeed(`${attemptId}:${q.id}:opts`));
      return { qid: q.id, kind: q.kind, variant, optionOrder, points: Number(q.points) || 1, tag: q.tag || 'general' };
    });
    const totalPoints = items.reduce((n, it) => n + it.points, 0);
    const layout: Layout = { items, pausedAt: null, pausedMs: 0 };

    const attempt = await this.prisma.masteryExamAttempt.create({
      data: {
        id: attemptId,
        userId,
        examId: exam.id,
        levelId: level.id,
        status: 'IN_PROGRESS',
        layout: layout as any,
        answers: items.map(() => null) as any,
        totalPoints,
        total: items.length,
      },
    });
    return this.attemptPayload(attempt, exam, level);
  }

  async resume(userId: string, attemptId: string) {
    const { attempt, exam, level } = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'IN_PROGRESS') return this.resultPayload(attempt, exam, level);
    return this.attemptPayload(attempt, exam, level);
  }

  // ------------------------------------------------------------------ events

  async event(userId: string, attemptId: string, dto: ExamEventDto) {
    const { attempt, exam, level } = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'IN_PROGRESS') {
      return { attemptId: attempt.id, submitted: true, status: attempt.status, violations: attempt.violations, autoSubmitted: attempt.status === 'SUBMITTED' };
    }

    // Time already up: finalize with whatever answers the client sent or we saved.
    if (this.remainingSeconds(attempt, exam) <= 0) {
      const answers = Array.isArray(dto.answers) ? dto.answers : Array.isArray(attempt.answers) ? attempt.answers : [];
      await this.prisma.masteryExamEvent.create({ data: { id: randomUUID(), attemptId: attempt.id, type: 'WARNING', detail: 'Time limit reached — attempt auto-submitted' } });
      const result = await this.finish(attempt, exam, level, answers, true);
      return { attemptId: attempt.id, submitted: true, autoSubmitted: true, reason: 'TIME_UP', violations: attempt.violations, ...result };
    }

    const layout = this.layoutOf(attempt);
    const answers = Array.isArray(dto.answers) ? dto.answers : Array.isArray(attempt.answers) ? attempt.answers : layout.items.map(() => null);
    let violations = attempt.violations;
    if (VIOLATION_TYPES.has(dto.type)) violations += 1;

    await this.prisma.masteryExamEvent.create({
      data: { id: randomUUID(), attemptId: attempt.id, type: dto.type, detail: dto.detail ? dto.detail.slice(0, 300) : null },
    });

    // Resume from a PAUSE-policy pause: stop the paused clock so the timer does not run while paused.
    let paused = !!layout.pausedAt;
    if (dto.type === 'RESUME' && layout.pausedAt) {
      layout.pausedMs = (layout.pausedMs || 0) + (Date.now() - layout.pausedAt);
      layout.pausedAt = null;
      paused = false;
    }

    const policy = exam.violationPolicy || 'WARN_ONLY';
    const maxViolations = exam.maxViolations || 3;

    if (policy === 'AUTO_SUBMIT' && violations >= maxViolations) {
      await this.prisma.masteryExamAttempt.update({ where: { id: attempt.id }, data: { violations, answers: answers as any } });
      const fresh = await this.prisma.masteryExamAttempt.findUnique({ where: { id: attempt.id } });
      const result = await this.finish({ ...fresh, violations }, exam, level, answers, true);
      return {
        attemptId: attempt.id,
        submitted: true,
        autoSubmitted: true,
        reason: 'VIOLATIONS',
        violations,
        maxViolations,
        violationPolicy: policy,
        warning: 'The exam was submitted automatically because the permitted number of exam-rule violations was reached.',
        result,
      };
    }

    if (policy === 'PAUSE' && violations >= maxViolations && !paused) {
      layout.pausedAt = Date.now();
      paused = true;
    }

    await this.prisma.masteryExamAttempt.update({
      where: { id: attempt.id },
      data: { violations, answers: answers as any, layout: layout as any },
    });

    const warning =
      dto.type === 'TAB_HIDDEN'
        ? 'You left the exam tab. That was recorded.'
        : dto.type === 'WINDOW_BLUR'
          ? 'The exam window lost focus. That was recorded.'
          : dto.type === 'FULLSCREEN_EXIT'
            ? 'You left fullscreen mode. That was recorded.'
            : dto.type === 'PASTE_BLOCKED'
              ? 'Pasting is disabled in the exam editor. That attempt was recorded.'
              : dto.type === 'COPY_BLOCKED'
                ? 'Copying is disabled in the exam editor. That attempt was recorded.'
                : null;

    return {
      attemptId: attempt.id,
      submitted: false,
      violations,
      maxViolations,
      violationPolicy: policy,
      warning,
      paused,
      autoSubmitted: false,
      remainingSeconds: this.remainingSeconds({ ...attempt, layout }, exam),
    };
  }

  // ------------------------------------------------------------------ submission + grading

  async submit(userId: string, attemptId: string, dto: ExamSubmitDto) {
    const { attempt, exam, level } = await this.loadAttempt(userId, attemptId);
    if (attempt.status === 'SUBMITTED') return this.resultPayload(attempt, exam, level);
    if (attempt.status !== 'IN_PROGRESS') throw new ConflictException({ code: 'ATTEMPT_CLOSED', message: 'This attempt is no longer active.' });
    const answers = Array.isArray(dto.answers) ? dto.answers : [];
    return this.finish(attempt, exam, level, answers, !!dto.auto);
  }

  private async finish(attempt: any, exam: any, level: any, answers: any[], auto: boolean) {
    if (attempt.status === 'SUBMITTED') return this.resultPayload(attempt, exam, level);
    const layout = this.layoutOf(attempt);
    const items = layout.items;
    const normalized: any[] = items.map((_, i) => (answers?.[i] === undefined ? null : answers[i]));

    const graded: any[] = new Array(items.length);
    const codeJobs: { index: number; item: LayoutItem; code: string; tests: { input: string; expected: string }[] }[] = [];

    items.forEach((item, i) => {
      const q = this.resolvedQuestion(exam, item);
      if (!q) {
        graded[i] = { correct: false, earned: 0, chosen: null, error: 'Question no longer exists in this exam.' };
        return;
      }
      if (item.kind === 'CODE') {
        const code = typeof normalized[i] === 'string' ? (normalized[i] as string) : '';
        const tests = Array.isArray(q.tests) ? q.tests : [];
        if (code.trim() && tests.length) {
          codeJobs.push({ index: i, item, code, tests: tests.map((t: any) => ({ input: t.input, expected: t.expected })) });
        } else {
          graded[i] = { correct: false, earned: 0, chosen: null, code: { passed: false, passedTests: 0, totalTests: tests.length, message: code.trim() ? 'This question has no hidden tests configured.' : 'No answer submitted.' } };
        }
      } else {
        const raw = normalized[i];
        const chosen = Number.isInteger(raw) && raw >= 0 && raw < (q.options || []).length ? raw : -1;
        const original = chosen >= 0 ? item.optionOrder[chosen] : -1;
        const correct = original === q.answer;
        graded[i] = { correct, earned: correct ? item.points : 0, chosen };
      }
    });

    // Run every code answer through the sandbox judge (never inside the API process).
    await Promise.all(
      codeJobs.map(async (job) => {
        let outcome: any = { passed: false, passedTests: 0, totalTests: job.tests.length, message: 'Execution failed.' };
        try {
          const evaluation: any = await this.judge.evaluateCode('python', job.code, job.tests, { timeLimitMs: 3000, memoryLimitMb: 256 });
          const passedTests = evaluation.results.filter((r: any) => r.status === 'ACCEPTED').length;
          const passed = passedTests === job.tests.length && job.tests.length > 0;
          const firstBad = evaluation.results.find((r: any) => r.status !== 'ACCEPTED');
          outcome = {
            passed,
            passedTests,
            totalTests: job.tests.length,
            message: passed ? 'All hidden tests passed.' : evaluation.compileOutput || (firstBad?.stderr || '').slice(0, 400) || `Hidden tests: ${passedTests} of ${job.tests.length} passed.`,
          };
        } catch (err: any) {
          outcome = { passed: false, passedTests: 0, totalTests: job.tests.length, message: err?.message || 'Execution failed.' };
        }
        graded[job.index] = { correct: outcome.passed, earned: outcome.passed ? job.item.points : 0, chosen: null, code: outcome };
      }),
    );

    let earned = 0;
    let correctCount = 0;
    items.forEach((item, i) => {
      const g = graded[i];
      earned += g.earned || 0;
      if (g.correct) correctCount += 1;
    });
    const totalPoints = items.reduce((n, it) => n + it.points, 0) || 1;
    const score = Math.round((earned / totalPoints) * 100);
    const passed = score >= (exam.passPercent || 60);
    const now = new Date();
    const durationSeconds = Math.round(this.elapsedMs(attempt, layout) / 1000);

    layout.graded = graded.map((g) => ({ correct: !!g.correct, earned: g.earned || 0, code: g.code ?? null }));

    let updated: any;
    try {
      updated = await this.prisma.masteryExamAttempt.update({
        where: { id: attempt.id },
        data: {
          layout: layout as any,
          status: 'SUBMITTED',
          answers: normalized as any,
          score,
          earned,
          totalPoints,
          correct: correctCount,
          total: items.length,
          passed,
          submittedAt: now,
          durationSeconds,
        },
      });
    } catch (err: any) {
      const again = await this.prisma.masteryExamAttempt.findUnique({ where: { id: attempt.id } });
      if (again?.status === 'SUBMITTED') return this.resultPayload(again, exam, level);
      throw err;
    }

    let xpAwarded = 0;
    let evoAwarded = 0;
    if (passed) {
      const existing = await this.prisma.masteryLevelCompletion.findUnique({ where: { userId_levelId: { userId: attempt.userId, levelId: level.id } } });
      if (!existing) {
        try {
          await this.prisma.masteryLevelCompletion.create({
            data: { id: randomUUID(), userId: attempt.userId, levelId: level.id, attemptId: attempt.id, score, xpAwarded: level.xpReward, evolutionStage: level.evolutionStage },
          });
          xpAwarded = level.xpReward;
          evoAwarded = Math.max(10, Math.round(level.xpReward / 10));
          await this.prisma.user.update({ where: { id: attempt.userId }, data: { evolutionPoints: { increment: evoAwarded } } });
          await this.gamification.awardXp(attempt.userId, xpAwarded, `Passed ${level.title} final exam`, 'MASTERY_LEVEL', level.id, { lessons: 1 });
        } catch (err: any) {
          if (err?.code !== 'P2002') throw err;
          xpAwarded = 0;
          evoAwarded = 0;
        }
      }
    }
    return this.resultPayload(updated, exam, level, { auto, xpAwarded, evoAwarded });
  }

  // ------------------------------------------------------------------ result (answers + explanations revealed only after submission)

  private async resultPayload(attempt: any, exam: any, level: any, extra?: { auto?: boolean; xpAwarded?: number; evoAwarded?: number }) {
    const layout = this.layoutOf(attempt);
    const items = layout.items;
    const stored: any[] = Array.isArray(attempt.answers) ? attempt.answers : [];
    const graded = layout.graded || [];

    const results = items.map((item, i) => {
      const q = this.resolvedQuestion(exam, item) || this.questionById(exam, item.qid);
      const your = stored[i] === undefined ? null : stored[i];
      const g = graded[i];
      if (!q) return { index: i, kind: item.kind, missing: true };
      if (item.kind === 'CODE') {
        return {
          index: i,
          kind: 'CODE',
          points: item.points,
          tag: item.tag,
          prompt: q.prompt,
          statement: q.statement,
          yourCode: typeof your === 'string' ? your : '',
          correctAnswer: null,
          correct: g ? g.correct : null,
          earned: g ? g.earned : null,
          code: g?.code ?? null,
          explain: q.explain ?? null,
        };
      }
      const options = (q.options || []) as string[];
      const chosen = Number.isInteger(your) && your >= 0 && your < options.length ? your : -1;
      const originalChosen = chosen >= 0 ? item.optionOrder[chosen] : -1;
      const correctShown = item.optionOrder.indexOf(q.answer);
      return {
        index: i,
        kind: item.kind,
        points: item.points,
        tag: item.tag,
        prompt: q.prompt,
        ...(q.code ? { code: q.code } : {}),
        options,
        yourAnswer: chosen,
        correctAnswer: correctShown,
        correct: originalChosen === q.answer,
        explain: q.explain,
        earned: g ? g.earned : null,
      };
    });

    const [completion, nextLevel, freshUser] = await Promise.all([
      this.prisma.masteryLevelCompletion.findUnique({ where: { userId_levelId: { userId: attempt.userId, levelId: level.id } } }),
      this.prisma.masteryLevel.findFirst({ where: { published: true, order: { gt: level.order } }, orderBy: { order: 'asc' }, select: { key: true, order: true, title: true, titleKn: true, tagline: true } }),
      this.prisma.user.findUnique({ where: { id: attempt.userId }, select: { xp: true, level: true, evolutionPoints: true } }),
    ]);

    const submitted: any = attempt;
    return {
      attemptId: submitted.id,
      status: submitted.status,
      auto: !!extra?.auto,
      passed: submitted.passed,
      score: submitted.score,
      earned: submitted.earned,
      totalPoints: submitted.totalPoints,
      passPercent: exam.passPercent,
      correct: submitted.correct,
      total: submitted.total,
      violations: submitted.violations,
      maxViolations: exam.maxViolations,
      durationSeconds: submitted.durationSeconds,
      submittedAt: submitted.submittedAt,
      level: {
        key: level.key, order: level.order, title: level.title, titleKn: level.titleKn, color: level.color, color2: level.color2,
        icon: level.icon, xpReward: level.xpReward, evolutionStage: level.evolutionStage,
      },
      completion: completion ? { score: completion.score, xpAwarded: completion.xpAwarded, evolutionStage: completion.evolutionStage, completedAt: completion.completedAt } : null,
      xpAwarded: extra?.xpAwarded ?? 0,
      evolutionPointsAwarded: extra?.evoAwarded ?? 0,
      user: freshUser ? { xp: freshUser.xp, level: freshUser.level, rank: rankFromLevel(freshUser.level).name, evolutionPoints: freshUser.evolutionPoints } : null,
      nextLevel: nextLevel ? { key: nextLevel.key, order: nextLevel.order, title: nextLevel.title, titleKn: nextLevel.titleKn, tagline: nextLevel.tagline, unlocked: !!submitted.passed } : null,
      noNextLevelYet: !nextLevel,
      results,
    };
  }

  async result(userId: string, attemptId: string) {
    const { attempt, exam, level } = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'SUBMITTED') throw new ConflictException({ code: 'NOT_SUBMITTED', message: 'Submit the exam to see the result.' });
    return this.resultPayload(attempt, exam, level);
  }

  /** Rules screen data for a level exam — never includes questions or answers. */
  async info(userId: string, levelKey: string) {
    const level: any = await this.prisma.masteryLevel.findUnique({
      where: { key: levelKey },
      include: { exam: true, topics: { where: { published: true }, select: { id: true } } },
    });
    if (!level || !level.published) throw new NotFoundException('Level not found');
    await assertLevelUnlocked(this.prisma as any, userId, level);
    const exam: any = level.exam;
    if (!exam || !exam.published) throw new NotFoundException('No exam is published for this level');
    const topicIds = level.topics.map((t: any) => t.id);
    const [completed, completion, attempts, active] = await Promise.all([
      this.prisma.masteryTopicCompletion.count({ where: { userId, levelId: level.id, topicId: { in: topicIds } } }),
      this.prisma.masteryLevelCompletion.findUnique({ where: { userId_levelId: { userId, levelId: level.id } } }),
      this.prisma.masteryExamAttempt.findMany({
        where: { userId, levelId: level.id, status: 'SUBMITTED' },
        orderBy: { startedAt: 'desc' },
        take: 10,
        select: { id: true, score: true, passed: true, submittedAt: true, violations: true, durationSeconds: true },
      }),
      this.prisma.masteryExamAttempt.findFirst({ where: { userId, levelId: level.id, status: 'IN_PROGRESS' }, orderBy: { startedAt: 'desc' } }),
    ]);
    const qs: any[] = Array.isArray(exam.questions) ? (exam.questions as any[]) : [];
    const types: Record<string, number> = {};
    for (const q of qs) types[q.kind] = (types[q.kind] || 0) + 1;
    return {
      level: {
        key: level.key, order: level.order, title: level.title, titleKn: level.titleKn, color: level.color, color2: level.color2,
        icon: level.icon, evolutionStage: level.evolutionStage, xpReward: level.xpReward,
        totalTopics: level.topics.length, completedTopics: completed,
      },
      exam: {
        title: exam.title, titleKn: exam.titleKn, description: exam.description, durationMinutes: exam.durationMinutes,
        passPercent: exam.passPercent, maxViolations: exam.maxViolations, violationPolicy: exam.violationPolicy,
        questionCount: qs.length, types, totalPoints: qs.reduce((n, q) => n + (Number(q.points) || 1), 0),
      },
      available: completed >= level.topics.length && level.topics.length > 0 && !completion,
      passed: !!completion,
      bestScore: completion?.score ?? null,
      completion: completion ? { score: completion.score, completedAt: completion.completedAt, evolutionStage: completion.evolutionStage } : null,
      activeAttemptId: active && this.remainingSeconds(active, exam) > 0 ? active.id : null,
      attempts,
      integrity: {
        cameraUsed: false,
        note: 'No camera or microphone is used. The exam records tab hiding, window blur, fullscreen exit and blocked paste/copy attempts, and applies the violation policy shown above.',
      },
    };
  }

  async history(userId: string, levelKey?: string) {
    const level = levelKey ? await this.prisma.masteryLevel.findUnique({ where: { key: levelKey }, select: { id: true } }) : null;
    const attempts = await this.prisma.masteryExamAttempt.findMany({
      where: { userId, ...(level ? { levelId: level.id } : {}) },
      orderBy: { startedAt: 'desc' },
      take: 20,
      select: { id: true, levelId: true, status: true, score: true, earned: true, totalPoints: true, passed: true, violations: true, startedAt: true, submittedAt: true, durationSeconds: true },
    });
    return { attempts };
  }
}
