import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SubmissionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { RoomsService } from '../social/rooms.service';
import { CaseResult, Evaluation, LANGUAGES, LanguageKey, LocalSandboxProvider, normalizeOutput, ProviderStatus } from './local-sandbox';
import { Judge0Provider } from './judge0.provider';
import type { TraceRun } from './python-trace';

function overallStatus(results: CaseResult[], compileOutput?: string): ProviderStatus {
  if (compileOutput && results.some((r) => r.status === 'COMPILE_ERROR')) return 'COMPILE_ERROR';
  if (results.some((r) => r.status === 'COMPILE_ERROR')) return 'COMPILE_ERROR';
  if (results.some((r) => r.status === 'INTERNAL_ERROR')) return 'INTERNAL_ERROR';
  if (results.some((r) => r.status === 'TIME_LIMIT_EXCEEDED')) return 'TIME_LIMIT_EXCEEDED';
  if (results.some((r) => r.status === 'RUNTIME_ERROR')) return 'RUNTIME_ERROR';
  if (results.some((r) => r.status === 'WRONG_ANSWER')) return 'WRONG_ANSWER';
  if (results.length > 0 && results.every((r) => r.status === 'ACCEPTED')) return 'ACCEPTED';
  return 'INTERNAL_ERROR';
}

const STATUS_LABEL: Record<ProviderStatus, string> = {
  ACCEPTED: 'Accepted',
  WRONG_ANSWER: 'Wrong Answer',
  TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
  RUNTIME_ERROR: 'Runtime Error',
  COMPILE_ERROR: 'Compilation Error',
  INTERNAL_ERROR: 'Internal Error',
};

@Injectable()
export class JudgeService {
  private readonly logger = new Logger(JudgeService.name);
  private readonly local = new LocalSandboxProvider();
  private readonly judge0: Judge0Provider | null;
  private runtimeCache: { at: number; value: any } | null = null;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
    private readonly rooms: RoomsService,
  ) {
    const url = (this.config.get<string>('JUDGE0_URL') || '').trim();
    this.judge0 = url ? new Judge0Provider(url, this.config.get<string>('JUDGE0_API_KEY')) : null;
  }

  private provider() {
    return this.judge0 || this.local;
  }

  async runtimeInfo(force = false) {
    if (this.runtimeCache && !force && Date.now() - this.runtimeCache.at < 20000) return this.runtimeCache.value;
    let value: any;
    if (this.judge0) {
      const ok = await this.judge0.ping();
      value = {
        provider: 'judge0',
        label: 'Judge0 isolated sandbox',
        available: ok,
        languages: LANGUAGES.map((l) => ({ key: l.key, name: l.name, monaco: l.monaco, available: ok })),
        message: ok
          ? 'Submissions run inside the isolated Judge0 cluster.'
          : 'Judge0 is configured but not reachable. Start it with "docker compose --profile judge0 up -d".',
      };
    } else {
      const avail = this.local.availability();
      value = {
        provider: 'local',
        label: 'Local sandbox (development)',
        available: true,
        languages: LANGUAGES.map((l) => ({ key: l.key, name: l.name, monaco: l.monaco, available: avail[l.key] })),
        message: 'Runs in a fresh temp directory with policy checks, timeouts and output caps. Use Judge0 for production isolation.',
      };
    }
    this.runtimeCache = { at: Date.now(), value };
    return value;
  }

  private async execute(source: string, language: LanguageKey, tests: { input: string; expected: string }[], timeLimitMs: number, memoryLimitMb: number): Promise<Evaluation> {
    return this.provider().evaluate(source, language, tests, { timeLimitMs, memoryLimitMb });
  }

  /**
   * Evaluate arbitrary source code against a list of test cases.
   * Used by the step-by-step learning tracks, whose challenges live in their own tables.
   */
  async evaluateCode(
    language: LanguageKey,
    sourceCode: string,
    tests: { input: string; expected: string }[],
    opts: { timeLimitMs?: number; memoryLimitMb?: number } = {},
  ): Promise<Evaluation> {
    this.validate(language, sourceCode);
    return this.execute(sourceCode, language, tests, opts.timeLimitMs ?? 3000, opts.memoryLimitMb ?? 256);
  }

  async run(userId: string, dto: { slug: string; language: LanguageKey; sourceCode: string }) {
    this.validate(dto.language, dto.sourceCode);
    const problem = await this.prisma.problem.findUnique({
      where: { slug: dto.slug },
      include: { testCases: { where: { isSample: true }, orderBy: { order: 'asc' } } },
    });
    if (!problem || !problem.published) throw new NotFoundException('Problem not found');
    if (problem.testCases.length === 0) throw new BadRequestException('This problem has no sample tests configured');

    let evaluation: Evaluation;
    try {
      evaluation = await this.execute(
        dto.sourceCode,
        dto.language,
        problem.testCases.map((t) => ({ input: t.input, expected: t.expectedOutput })),
        problem.timeLimitMs,
        problem.memoryLimitMb,
      );
    } catch (err: any) {
      this.logger.error(`Judge run failed: ${err?.message}`);
      return {
        mode: 'run', status: 'INTERNAL_ERROR', passedTests: 0, totalTests: problem.testCases.length, results: [],
        runtimeMs: 0, memoryKb: 0, message: `Execution service error: ${err?.message || 'unknown error'}`,
      };
    }

    const status = overallStatus(evaluation.results, evaluation.compileOutput);
    const results = evaluation.results.map((r, i) => ({
      index: i + 1, isSample: true, passed: r.status === 'ACCEPTED', status: r.status, statusLabel: STATUS_LABEL[r.status],
      input: problem.testCases[i].input, expected: problem.testCases[i].expectedOutput, actual: r.stdout,
      stderr: r.stderr, runtimeMs: r.runtimeMs, memoryKb: r.memoryKb,
    }));
    return {
      mode: 'run', status, statusLabel: STATUS_LABEL[status], passedTests: results.filter((r) => r.passed).length,
      totalTests: results.length, results, compileOutput: evaluation.compileOutput || null,
      runtimeMs: Math.max(0, ...evaluation.results.map((r) => r.runtimeMs)),
      memoryKb: Math.max(0, ...evaluation.results.map((r) => r.memoryKb || 0)),
      message: status === 'ACCEPTED' ? 'All sample tests passed.' : 'Some sample tests did not pass.',
    };
  }

  async submit(userId: string, dto: { slug: string; language: LanguageKey; sourceCode: string }) {
    this.validate(dto.language, dto.sourceCode);
    const problem = await this.prisma.problem.findUnique({
      where: { slug: dto.slug },
      include: {
        testCases: { orderBy: { order: 'asc' } },
        bossBattle: true,
      },
    });
    if (!problem || !problem.published) throw new NotFoundException('Problem not found');
    if (problem.testCases.length === 0) throw new BadRequestException('This problem has no tests configured');

    const priorAccepted = await this.prisma.submission.count({ where: { userId, problemId: problem.id, status: SubmissionStatus.ACCEPTED } });
    if (problem.isBoss) await this.gamification.trackBossAttempt(userId);

    let evaluation: Evaluation;
    try {
      evaluation = await this.execute(
        dto.sourceCode,
        dto.language,
        problem.testCases.map((t) => ({ input: t.input, expected: t.expectedOutput })),
        problem.timeLimitMs,
        problem.memoryLimitMb,
      );
    } catch (err: any) {
      this.logger.error(`Judge submit failed: ${err?.message}`);
      evaluation = {
        compileOutput: `Execution service error: ${err?.message || 'unknown error'}`,
        results: problem.testCases.map(() => ({ status: 'INTERNAL_ERROR' as ProviderStatus, stdout: '', stderr: 'Execution service unavailable', runtimeMs: 0, memoryKb: null })),
      };
    }

    const status = overallStatus(evaluation.results, evaluation.compileOutput);
    const passedTests = evaluation.results.filter((r) => r.status === 'ACCEPTED').length;
    const totalTests = problem.testCases.length;
    const runtimeMs = Math.max(0, ...evaluation.results.map((r) => r.runtimeMs));
    const memoryKb = Math.max(0, ...evaluation.results.map((r) => r.memoryKb || 0));
    const firstFail = evaluation.results.findIndex((r) => r.status !== 'ACCEPTED');
    let errorMessage: string | null = null;
    if (status === 'COMPILE_ERROR') errorMessage = (evaluation.compileOutput || 'Compilation failed').slice(0, 2000);
    else if (status === 'TIME_LIMIT_EXCEEDED') errorMessage = `Time limit exceeded (${problem.timeLimitMs} ms) on test ${firstFail + 1}`;
    else if (status === 'RUNTIME_ERROR') errorMessage = (evaluation.results[firstFail]?.stderr || 'Runtime error').slice(0, 1000);
    else if (status === 'WRONG_ANSWER') errorMessage = `Wrong answer on test ${firstFail + 1}`;
    else if (status === 'INTERNAL_ERROR') errorMessage = (evaluation.compileOutput || 'Execution service error').slice(0, 1000);

    const results = evaluation.results.map((r, i) => {
      const sample = problem.testCases[i].isSample;
      const base: any = {
        index: i + 1, isSample: sample, passed: r.status === 'ACCEPTED', status: r.status,
        statusLabel: STATUS_LABEL[r.status], runtimeMs: r.runtimeMs, memoryKb: r.memoryKb,
      };
      if (sample) {
        base.input = problem.testCases[i].input;
        base.expected = problem.testCases[i].expectedOutput;
        base.actual = r.stdout.slice(0, 2000);
        base.stderr = r.stderr.slice(0, 1000);
      } else if (r.status !== 'ACCEPTED') {
        base.message = r.status === 'WRONG_ANSWER' ? 'Output did not match the expected answer on this hidden test.' : (r.stderr || STATUS_LABEL[r.status]).slice(0, 300);
      }
      return base;
    });

    const submission = await this.prisma.submission.create({
      data: {
        userId,
        problemId: problem.id,
        language: dto.language,
        sourceCode: dto.sourceCode,
        status: status as SubmissionStatus,
        passedTests,
        totalTests,
        runtimeMs,
        memoryKb,
        errorMessage,
        results: results as any,
      },
    });

    let award: any = null;
    let bossFirst = false;
    let xpAwarded = 0;

    if (status === 'ACCEPTED') {
      const isFirstSolve = priorAccepted === 0;
      if (problem.bossBattle) {
        const existing = await this.prisma.bossCompletion.findUnique({
          where: { userId_bossId: { userId, bossId: problem.bossBattle.id } },
        });
        if (!existing) {
          await this.prisma.bossCompletion.create({ data: { userId, bossId: problem.bossBattle.id } });
          bossFirst = true;
        }
      }
      const config = await this.gamification.getXpConfig();
      if (isFirstSolve) {
        xpAwarded = problem.xpReward + (config.firstSolveBonus || 0);
        award = await this.gamification.awardXp(
          userId,
          xpAwarded,
          problem.isBoss ? `Boss defeated: ${problem.bossBattle?.title || problem.title}` : `Solved: ${problem.title}`,
          'problem',
          problem.id,
          { solves: 1, bosses: bossFirst ? 1 : 0 },
        );
      } else if (bossFirst && problem.bossBattle) {
        xpAwarded = problem.bossBattle.xpReward;
        award = await this.gamification.awardXp(userId, xpAwarded, `Boss defeated: ${problem.bossBattle.title}`, 'boss', problem.bossBattle.id, { bosses: 1 });
      }
      await this.rooms.markSolved(userId, problem.slug);
    }

    return {
      mode: 'submit',
      submission: {
        id: submission.id, status, statusLabel: STATUS_LABEL[status], passedTests, totalTests,
        runtimeMs, memoryKb, errorMessage, compileOutput: evaluation.compileOutput || null,
        results, createdAt: submission.createdAt,
      },
      xpAwarded,
      firstSolve: status === 'ACCEPTED' && priorAccepted === 0,
      bossDefeated: bossFirst,
      award,
      message:
        status === 'ACCEPTED'
          ? xpAwarded > 0 ? `Accepted! +${xpAwarded} XP` : 'Accepted! (XP already earned for this problem)'
          : `${STATUS_LABEL[status]} — ${passedTests}/${totalTests} tests passed`,
    };
  }

  /** Which language toolchains the local sandbox can actually execute right now (used by /health). */
  sandboxAvailability(): Record<string, boolean> {
    return this.local.availability();
  }

  /** Real execution trace for the live visualizer. Only the local Python sandbox can trace; other languages get an honest unavailable answer. */
  async trace(language: LanguageKey, source: string, stdin: string, timeLimitMs = 3000): Promise<TraceRun> {
    if (language !== 'python' && language !== 'javascript') {
      return { available: false, reason: 'unsupported_language', message: 'Live step-by-step visualization is verified for Python 3 and JavaScript only. The actual run result is shown for this language without an execution trace.' };
    }
    if (this.config.get<string>('JUDGE0_URL')) {
      return { available: false, reason: 'judge0', message: 'Execution tracing needs the local sandbox. Unset JUDGE0_URL to use the live visualizer.' };
    }
    try {
      if (language === 'javascript') return await this.local.traceJavaScriptOutOfProcess(source, stdin, { timeLimitMs });
      return await this.local.tracePython(source, stdin, { timeLimitMs });
    } catch {
      return { available: false, reason: 'error', message: 'A reliable execution trace could not be produced for this run.' };
    }
  }

  private validate(language: LanguageKey, sourceCode: string) {
    if (!LANGUAGES.some((l) => l.key === language)) throw new BadRequestException('Unsupported language');
    if (!sourceCode || !sourceCode.trim()) throw new BadRequestException('Write some code before running');
    if (sourceCode.length > 80000) throw new BadRequestException('Source code is too large (80,000 character limit)');
  }

  async playground(dto: { language: LanguageKey; sourceCode: string; stdin?: string }) {
    this.validate(dto.language, dto.sourceCode);
    let evaluation: Evaluation;
    try {
      evaluation = await this.execute(dto.sourceCode, dto.language, [{ input: dto.stdin || '', expected: '__DSA_PLAYGROUND__' }], 4000, 128);
    } catch (err: any) {
      return { status: 'INTERNAL_ERROR', stdout: '', stderr: `Execution service error: ${err?.message || 'unknown error'}`, compileOutput: null, runtimeMs: 0, memoryKb: 0, message: 'Execution service unavailable' };
    }
    const r = evaluation.results[0];
    let status = 'OK';
    if (r.status === 'COMPILE_ERROR') status = 'COMPILE_ERROR';
    else if (r.status === 'TIME_LIMIT_EXCEEDED') status = 'TIME_LIMIT_EXCEEDED';
    else if (r.status === 'RUNTIME_ERROR') status = 'RUNTIME_ERROR';
    else if (r.status === 'INTERNAL_ERROR') status = 'INTERNAL_ERROR';
    return {
      status, stdout: r.stdout, stderr: r.stderr, compileOutput: evaluation.compileOutput || null,
      runtimeMs: r.runtimeMs, memoryKb: r.memoryKb,
      message: status === 'OK' ? 'Program finished.' : status === 'COMPILE_ERROR' ? 'Compilation failed.' : status === 'TIME_LIMIT_EXCEEDED' ? 'Time limit exceeded.' : status === 'RUNTIME_ERROR' ? 'Runtime error.' : 'Execution failed.',
    };
  }

  async history(userId: string, problemSlug?: string, limit = 20) {
    const take = Math.min(50, Math.max(1, Number(limit) || 20));
    const submissions = await this.prisma.submission.findMany({
      where: { userId, ...(problemSlug ? { problem: { slug: problemSlug } } : {}) },
      orderBy: { createdAt: 'desc' },
      take,
      select: {
        id: true, language: true, status: true, passedTests: true, totalTests: true, runtimeMs: true,
        memoryKb: true, errorMessage: true, createdAt: true, problem: { select: { slug: true, title: true, difficulty: true } },
      },
    });
    return { submissions };
  }
}
