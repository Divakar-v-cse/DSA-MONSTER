import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SubmissionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { GamificationService } from '../gamification/gamification.service';
import { RunArenaDto, SubmitArenaDto } from './arena.dto';
import { ARENA_REFERENCES } from './arena-bank';

const STAGE_FLAGS = ['conceptDone', 'visualDone', 'codeDone', 'teacherDone', 'practiceDone', 'logicPassed', 'masteryPassed'] as const;
const MASTERY_REQUIRED = 80;

export const RANKS = [
  { rank: 1, name: 'Code Rookie', nameKn: 'ಕೋಡ್ ರೂಕಿ', min: 0 },
  { rank: 2, name: 'Logic Explorer', nameKn: 'ತರ್ಕ ಸಂಶೋಧಕ', min: 20 },
  { rank: 3, name: 'Code Builder', nameKn: 'ಕೋಡ್ ಬಿಲ್ಡರ್', min: 40 },
  { rank: 4, name: 'Logic Warrior', nameKn: 'ತರ್ಕ ಯೋಧ', min: 55 },
  { rank: 5, name: 'Algorithm Hunter', nameKn: 'ಅಲ್ಗಾರಿದಮ್ ಬೇಟೆಗಾರ', min: 70 },
  { rank: 6, name: 'Problem Solver', nameKn: 'ಸಮಸ್ಯೆ ಪರಿಹಾರಕ', min: 80 },
  { rank: 7, name: 'Monster Programmer', nameKn: 'ಮಾನ್ಸ್ಟರ್ ಪ್ರೋಗ್ರಾಮರ್', min: 95 },
];

const LEVEL_INFO: Record<number, { name: string; difficulty: string; blurb: string }> = {
  1: { name: 'Beginner', difficulty: 'BEGINNER', blurb: 'Basic implementation, conditions, loops, functions, arrays, strings and maths.' },
  2: { name: 'Easy', difficulty: 'EASY', blurb: 'Arrays, strings, searching, sorting, frequency counting, hash maps and basic recursion.' },
  3: { name: 'Intermediate', difficulty: 'MEDIUM', blurb: 'Two pointers, sliding window, prefix sums, binary search, stack, queue, linked lists, trees and heaps.' },
  4: { name: 'Advanced', difficulty: 'HARD', blurb: 'Graphs, BFS, DFS, greedy, backtracking, dynamic programming, advanced trees and shortest paths.' },
  5: { name: 'Interview & Competitive', difficulty: 'EXPERT', blurb: 'Mixed-topic challenges, timed contests, interview-style and optimisation problems.' },
};

const XP_BY_DIFFICULTY: Record<string, number> = { BEGINNER: 30, EASY: 40, MEDIUM: 60, HARD: 90, EXPERT: 120 };

type LangMastery = {
  key: string;
  name: string;
  color: string;
  mastery: number;
  completedTopics: number;
  totalTopics: number;
  codingPassed: number;
  masteryTestsPassed: number;
  projectsCompleted: number;
  modulesExamsPassed: number;
  rank: { rank: number; name: string; nameKn: string; min: number };
  nextRank: { rank: number; name: string; min: number } | null;
  eligible: boolean;
  weakTopics: { slug: string; title: string; score: number }[];
  remaining: string[];
  selected: boolean;
};

@Injectable()
export class ArenaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly judge: JudgeService,
    private readonly gamification: GamificationService,
  ) {}

  // ------------------------------------------------------------------ programming mastery (server-computed only)

  private rankFor(mastery: number, arenaSolved = 0) {
    let current = RANKS[0];
    for (const r of RANKS) {
      if (r.rank === 7) continue; // Monster Programmer needs arena proof as well
      if (mastery >= r.min) current = r;
    }
    if (mastery >= 95 && arenaSolved >= 5) current = RANKS[6];
    const next = RANKS.find((r) => r.rank === current.rank + 1) ?? null;
    return { rank: current, nextRank: next ? { rank: next.rank, name: next.name, min: next.min } : null };
  }

  async mastery(userId: string) {
    const [languages, topics, progress, accepted, user] = await Promise.all([
      this.prisma.language.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.trackTopic.findMany({ where: { published: true }, select: { id: true, languageId: true, slug: true, title: true }, orderBy: { order: 'asc' } }),
      this.prisma.trackProgress.findMany({ where: { userId } }),
      this.prisma.trackSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED }, select: { problemId: true }, distinct: ['problemId'] }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { selectedLanguage: true } }),
    ]);
    const progByTopic = new Map(progress.map((p) => [p.topicId, p]));
    const acceptedIds = accepted.map((a) => a.problemId);
    const solvedProblems = acceptedIds.length
      ? await this.prisma.trackProblem.findMany({ where: { id: { in: acceptedIds } }, select: { topicId: true } })
      : [];
    const codingByTopic = new Map<string, number>();
    for (const p of solvedProblems) codingByTopic.set(p.topicId, (codingByTopic.get(p.topicId) || 0) + 1);
    const arenaSolved = await this.prisma.arenaSubmission.count({ where: { userId, status: SubmissionStatus.ACCEPTED } });

    const perLang: LangMastery[] = languages.map((l) => {
      const list = topics.filter((t) => t.languageId === l.id);
      const total = list.length;
      let sum = 0;
      let completedTopics = 0;
      let masteryTestsPassed = 0;
      const weak: { slug: string; title: string; score: number }[] = [];
      for (const t of list) {
        const p: any = progByTopic.get(t.id);
        const stagesDone = p ? STAGE_FLAGS.filter((f) => !!p[f]).length : 0;
        const best = p?.bestMasteryScore ?? 0;
        const done = !!p?.masteryPassed;
        if (done) {
          masteryTestsPassed += 1;
          completedTopics += 1;
        }
        const score = done ? 100 : Math.min(99, Math.round((stagesDone / 7) * 60 + (best / 100) * 40));
        sum += score;
        if (score < 60) weak.push({ slug: t.slug, title: t.title, score });
      }
      const mastery = total ? Math.round(sum / total) : 0;
      const { rank, nextRank } = this.rankFor(mastery, arenaSolved);
      const codingPassed = list.reduce((n, t) => n + (codingByTopic.get(t.id) || 0), 0);
      const eligible = mastery >= MASTERY_REQUIRED && total > 0;
      const remaining: string[] = [];
      if (!eligible) remaining.push(`Reach ${MASTERY_REQUIRED}% verified mastery (now ${mastery}%).`);
      const incomplete = total - completedTopics;
      if (incomplete > 0) remaining.push(`Complete and pass the mastery test for ${incomplete} remaining topic${incomplete === 1 ? '' : 's'}.`);
      if (weak.length) remaining.push(`Revise weak topics: ${weak.slice(0, 3).map((w) => w.title).join(', ')}.`);
      if (!eligible) remaining.push('Every stage needs real submissions: reading check, visual check, code run, teacher check, guided problem, logic problems and the mastery test.');
      return {
        key: l.key, name: l.name, color: l.color, mastery,
        completedTopics, totalTopics: total, codingPassed, masteryTestsPassed,
        projectsCompleted: 0, modulesExamsPassed: 0,
        rank: { rank: rank.rank, name: rank.name, nameKn: rank.nameKn, min: rank.min }, nextRank, eligible, weakTopics: weak.slice(0, 4), remaining,
        selected: user?.selectedLanguage === l.key,
      };
    });

    const best = [...perLang].sort((a, b) => b.mastery - a.mastery)[0] || null;
    const selected = perLang.find((l) => l.selected) || best;
    return {
      required: MASTERY_REQUIRED,
      languages: perLang,
      selected,
      eligible: perLang.some((l) => l.eligible),
      arenaSolved,
      ranks: RANKS,
      // Projects and module exams are designed as the next programme modules; honestly reported as not yet available.
      scopeNote: 'Mastery is computed on the server from verified stage flags and mastery-test scores. Module projects and module examinations are not part of the platform yet, so they currently contribute 0% of the score and are not listed as requirements.',
    };
  }

  private async assertArenaEnabled() {
    const row = await this.prisma.setting.findUnique({ where: { key: 'portal' } });
    if (row && (row.value as any)?.arenaEnabled === false) {
      throw new ForbiddenException({ code: 'ARENA_DISABLED', message: 'The Problem Solving Arena is temporarily disabled by the administrator.' });
    }
  }

  private async assertEligible(userId: string) {
    await this.assertArenaEnabled();
    const m = await this.mastery(userId);
    if (!m.eligible) {
      throw new ForbiddenException({
        code: 'ARENA_LOCKED',
        message: `The Problem Solving Arena unlocks at ${MASTERY_REQUIRED}% verified programming mastery. Complete your language track first.`,
        mastery: m.selected?.mastery ?? 0,
        remaining: m.selected?.remaining ?? [],
      });
    }
    return m;
  }

  // ------------------------------------------------------------------ catalog

  async catalog(userId: string) {
    await this.assertArenaEnabled();
    const m = await this.mastery(userId);
    const [problems, accepted, attempts] = await Promise.all([
      this.prisma.arenaProblem.findMany({ where: { published: true }, orderBy: [{ level: 'asc' }, { order: 'asc' }], select: { id: true, slug: true, title: true, titleKn: true, level: true, difficulty: true, tags: true, order: true } }),
      this.prisma.arenaSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED }, select: { problemId: true }, distinct: ['problemId'] }),
      this.prisma.arenaSubmission.groupBy({ by: ['problemId'], where: { userId }, _count: { _all: true } }),
    ]);
    const solvedSet = new Set(accepted.map((a) => a.problemId));
    const attemptsMap = new Map(attempts.map((a) => [a.problemId, a._count._all]));

    const levels = [1, 2, 3, 4, 5].map((level) => {
      const list = problems.filter((p) => p.level === level);
      const solved = list.filter((p) => solvedSet.has(p.id)).length;
      return { level, ...LEVEL_INFO[level], total: list.length, solved, problems: list.map((p) => ({ slug: p.slug, title: p.title, titleKn: p.titleKn, level: p.level, difficulty: p.difficulty, tags: p.tags, solved: solvedSet.has(p.id), attempts: attemptsMap.get(p.id) ?? 0 })) };
    });

    // Level 1 opens first; each next level needs 3 solves in the previous one (or all of them if fewer exist).
    let previousSolved = true;
    const withLocks = levels.map((lv) => {
      const unlocked = m.eligible && previousSolved && lv.total > 0;
      const need = Math.min(3, lv.total);
      previousSolved = previousSolved && lv.solved >= need;
      return { ...lv, unlocked, neededToUnlockNext: need };
    });

    const totalSolved = accepted.length;
    const byDiff = { BEGINNER: 0, EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 } as Record<string, number>;
    for (const p of problems) if (solvedSet.has(p.id)) byDiff[p.difficulty] = (byDiff[p.difficulty] || 0) + 1;

    // Weak tags: tags of attempted-but-unsolved problems.
    const tagFails = new Map<string, number>();
    for (const p of problems) {
      if (solvedSet.has(p.id) || !attemptsMap.get(p.id)) continue;
      for (const t of (p.tags as string[]) || []) tagFails.set(t, (tagFails.get(t) ?? 0) + 1);
    }
    const weakTags = Array.from(tagFails.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([tag, fails]) => ({ tag, fails }));

    const recommended = withLocks.filter((l) => l.unlocked).flatMap((l) => l.problems).find((p) => !p.solved) || null;

    return {
      eligible: m.eligible,
      mastery: m.selected,
      solved: totalSolved,
      totalProblems: problems.length,
      byDifficulty: byDiff,
      levels: withLocks,
      weakTags,
      recommended,
      references: ARENA_REFERENCES,
      note: 'Arena problems are original DSA MONSTER problems. External platforms are linked for further practice only — no external content is imported or scraped.',
    };
  }

  // ------------------------------------------------------------------ problem access

  private async loadProblem(slug: string) {
    const problem = await this.prisma.arenaProblem.findUnique({ where: { slug }, include: { tests: { orderBy: { order: 'asc' } } } });
    if (!problem || !problem.published) throw new NotFoundException('Problem not found');
    return problem;
  }

  private async assertLevelOpen(userId: string, problem: { level: number }) {
    if (problem.level <= 1) return;
    const prev = await this.prisma.arenaProblem.findMany({ where: { published: true, level: problem.level - 1 }, select: { id: true } });
    const done = await this.prisma.arenaSubmission.findMany({ where: { userId, status: SubmissionStatus.ACCEPTED, problemId: { in: prev.map((p) => p.id) } }, select: { problemId: true }, distinct: ['problemId'] });
    const need = Math.min(3, prev.length);
    if (done.length < need) {
      throw new ForbiddenException({ code: 'LEVEL_LOCKED', message: `Solve ${need} problems in Level ${problem.level - 1} to unlock this level. You have solved ${done.length}.`, need, solved: done.length });
    }
  }

  private publicProblem(p: any, userId?: string) {
    const acceptedList = p.submissions || [];
    return {
      slug: p.slug, title: p.title, titleKn: p.titleKn, level: p.level, difficulty: p.difficulty, tags: p.tags,
      statement: p.statement, constraints: p.constraints, examples: p.examples, hints: p.hints, starterCode: p.starterCode,
      timeLimitMs: p.timeLimitMs, source: p.source, externalUrl: p.externalUrl, externalName: p.externalName,
      complexity: p.complexity ?? null, explanation: p.explanation ?? null, visualizer: p.visualizer ?? null,
      sampleTests: p.tests.filter((t: any) => t.isSample).map((t: any) => ({ input: t.input, expectedOutput: t.expectedOutput })),
      testsCount: p.tests.length,
      solved: acceptedList.some((s: any) => s.status === SubmissionStatus.ACCEPTED),
      attempts: acceptedList.length,
      levelInfo: LEVEL_INFO[p.level],
      _userId: userId,
    };
  }

  async getProblem(userId: string, slug: string) {
    await this.assertEligible(userId);
    const problem = await this.loadProblem(slug);
    await this.assertLevelOpen(userId, problem);
    const submissions = await this.prisma.arenaSubmission.findMany({ where: { userId, problemId: problem.id }, orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, language: true, status: true, passedTests: true, totalTests: true, runtimeMs: true, createdAt: true } });
    const { _userId, ...pub } = this.publicProblem({ ...problem, submissions }, userId);
    return { ...pub, history: submissions };
  }

  // ------------------------------------------------------------------ run (with real trace)

  async run(userId: string, slug: string, dto: RunArenaDto) {
    await this.assertEligible(userId);
    const problem = await this.loadProblem(slug);
    await this.assertLevelOpen(userId, problem);
    const samples = problem.tests.filter((t) => t.isSample);
    const first = samples[0] || problem.tests[0];
    const stdin = dto.stdin !== undefined && dto.stdin !== '' ? dto.stdin : first?.input ?? '';
    const tests = samples.length ? samples : problem.tests.slice(0, 1);

    const evaluation: any = await this.judge.evaluateCode(dto.language as any, dto.sourceCode, tests.map((t) => ({ input: t.input, expected: t.expectedOutput })), { timeLimitMs: problem.timeLimitMs, memoryLimitMb: 256 });
    const results = evaluation.results.map((r: any, i: number) => ({ index: i, status: r.status, passed: r.status === 'ACCEPTED', runtimeMs: r.runtimeMs, input: tests[i].input, expected: tests[i].expectedOutput, actual: (r.stdout ?? '').slice(0, 2000), stderr: (r.stderr ?? '').slice(0, 1000) }));
    const status = evaluation.compileOutput && results.every((r: any) => r.status === 'COMPILE_ERROR') ? 'COMPILE_ERROR' : results.some((r: any) => r.status === 'COMPILE_ERROR') ? 'COMPILE_ERROR' : results.find((r: any) => r.status !== 'ACCEPTED')?.status ?? 'ACCEPTED';

    // Trace the same program with the same stdin. If no reliable trace exists we say so — never fake one.
    const trace = await this.judge.trace(dto.language as any, dto.sourceCode, stdin, problem.timeLimitMs);

    return {
      status,
      passedTests: results.filter((r: any) => r.passed).length,
      totalTests: results.length,
      results,
      compileOutput: evaluation.compileOutput ?? null,
      trace,
      traceInput: stdin,
    };
  }

  // ------------------------------------------------------------------ submit

  async submit(userId: string, slug: string, dto: SubmitArenaDto) {
    await this.assertEligible(userId);
    const problem = await this.loadProblem(slug);
    await this.assertLevelOpen(userId, problem);
    const tests = problem.tests.map((t) => ({ input: t.input, expected: t.expectedOutput, isSample: t.isSample }));
    const evaluation: any = await this.judge.evaluateCode(dto.language as any, dto.sourceCode, tests.map(({ input, expected }) => ({ input, expected })), { timeLimitMs: problem.timeLimitMs, memoryLimitMb: 256 });
    const results = evaluation.results.map((r: any, i: number) => ({
      index: i, hidden: !tests[i].isSample, status: r.status, passed: r.status === 'ACCEPTED', runtimeMs: r.runtimeMs,
      ...(tests[i].isSample ? { input: tests[i].input, expected: tests[i].expected, actual: (r.stdout ?? '').slice(0, 2000), stderr: (r.stderr ?? '').slice(0, 1000) } : {}),
    }));
    const passedTests = results.filter((r: any) => r.passed).length;
    const accepted = passedTests === tests.length && tests.length > 0;
    const status = accepted ? 'ACCEPTED' : (results.find((r: any) => r.status !== 'ACCEPTED')?.status ?? 'WRONG_ANSWER');
    const firstFailed = results.find((r: any) => !r.passed) || null;

    // Real trace of the submitted program on its first sample (used by the visualizer + stored trimmed with the submission).
    const sample = tests.find((t) => t.isSample) || tests[0];
    const trace = await this.judge.trace(dto.language as any, dto.sourceCode, sample?.input ?? '', problem.timeLimitMs);
    const trimmedTrace = trace.available ? { ...trace, steps: trace.steps.slice(0, 1500) } : trace;

    const previouslyAccepted = await this.prisma.arenaSubmission.count({ where: { userId, problemId: problem.id, status: SubmissionStatus.ACCEPTED } });
    const submission = await this.prisma.arenaSubmission.create({
      data: {
        id: randomUUID(), userId, problemId: problem.id, language: dto.language, sourceCode: dto.sourceCode,
        status: accepted ? SubmissionStatus.ACCEPTED : SubmissionStatus[status as keyof typeof SubmissionStatus] ?? SubmissionStatus.WRONG_ANSWER,
        passedTests, totalTests: tests.length,
        runtimeMs: results.reduce((m: number, r: any) => Math.max(m, r.runtimeMs || 0), 0) || null,
        errorMessage: firstFailed?.stderr || evaluation.compileOutput || null,
        results: results as any, trace: trimmedTrace as any,
      },
    });

    let xpAwarded = 0;
    if (accepted && previouslyAccepted === 0) {
      xpAwarded = XP_BY_DIFFICULTY[problem.difficulty] ?? 30;
      try {
        await this.gamification.awardXp(userId, xpAwarded, `Problem Solving Arena: ${problem.title}`, 'ARENA_PROBLEM', problem.id);
      } catch {
        xpAwarded = 0;
      }
    }

    return {
      submissionId: submission.id, accepted, status, passedTests, totalTests: tests.length, results,
      compileOutput: evaluation.compileOutput ?? null,
      firstFailed: firstFailed ? { index: firstFailed.index, hidden: firstFailed.hidden, input: firstFailed.input, expected: firstFailed.expected, actual: firstFailed.actual, stderr: firstFailed.stderr, status: firstFailed.status } : null,
      trace, traceInput: sample?.input ?? '', xpAwarded,
    };
  }

  async submissions(userId: string, slug?: string) {
    const problem = slug ? await this.prisma.arenaProblem.findUnique({ where: { slug }, select: { id: true } }) : null;
    const list = await this.prisma.arenaSubmission.findMany({
      where: { userId, ...(problem ? { problemId: problem.id } : {}) },
      orderBy: { createdAt: 'desc' }, take: 30,
      select: { id: true, language: true, status: true, passedTests: true, totalTests: true, runtimeMs: true, createdAt: true, problem: { select: { slug: true, title: true, difficulty: true } } },
    });
    return { submissions: list };
  }
}
