import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ArenaService } from '../arena/arena.service';
import { PortalAuthService } from './portal.service';
import type { PortalAdmin } from './portal.guard';

const DAY = 24 * 60 * 60 * 1000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Read-side of the admin portal: dashboard overview, student management, submissions, exams,
 * analytics and platform settings. Everything is computed from live tables (no demo numbers).
 */
@Injectable()
export class PortalInsightsService {
  constructor(private readonly prisma: PrismaService, private readonly arena: ArenaService, private readonly auth: PortalAuthService) {}

  // ------------------------------------------------------------------ shared: mastery per student
  private async masteryOf(userIds: string[]) {
    const out: any[] = [];
    for (let i = 0; i < userIds.length; i += 8) {
      const chunk = userIds.slice(i, i + 8);
      const results = await Promise.all(chunk.map((id) => this.arena.mastery(id).catch(() => null)));
      results.forEach((m, idx) => { if (m) out.push({ userId: chunk[idx], ...m }); });
    }
    return out;
  }

  private async studentIds() {
    const rows = await this.prisma.user.findMany({ where: { role: 'STUDENT' }, select: { id: true }, orderBy: { createdAt: 'asc' }, take: 500 });
    return rows.map((r) => r.id);
  }

  // ------------------------------------------------------------------ overview
  async overview() {
    const since7 = new Date(Date.now() - 7 * DAY);
    const since14 = new Date(Date.now() - 14 * DAY);
    const [totalStudents, activeStudents, suspendedStudents, tracks, publishedLessons, totalLessons, arenaProblems, publishedProblems, legacySubs, arenaSubs, trackSubs, masterySubs, languages, completionGroups, publishedByLang, recentSubs] = await Promise.all([
      this.prisma.user.count({ where: { role: 'STUDENT' } }),
      this.prisma.user.count({ where: { role: 'STUDENT', lastActiveDate: { gte: since7 } } }),
      this.prisma.user.count({ where: { role: 'STUDENT', suspended: true } }),
      this.prisma.language.count(),
      this.prisma.trackTopic.count({ where: { published: true } }),
      this.prisma.trackTopic.count(),
      this.prisma.arenaProblem.count(),
      this.prisma.arenaProblem.count({ where: { published: true } }),
      this.prisma.submission.count(),
      this.prisma.arenaSubmission.count(),
      this.prisma.trackSubmission.count(),
      this.prisma.masterySubmission.count(),
      this.prisma.language.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.topicCompletion.findMany({ select: { languageId: true, topicId: true } }),
      this.prisma.trackTopic.groupBy({ by: ['languageId'], where: { published: true }, _count: { _all: true } }),
      this.prisma.arenaSubmission.findMany({ where: { createdAt: { gte: since14 } }, select: { createdAt: true } }),
    ]);

    const ids = await this.studentIds();
    const masteries = await this.masteryOf(ids);
    const scores = masteries.map((m) => m.selected?.mastery ?? 0);
    const averageMastery = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    const rankDistribution: Record<string, number> = {};
    for (const m of masteries) {
      const name = m.selected?.rank?.name || 'Unranked';
      rankDistribution[name] = (rankDistribution[name] || 0) + 1;
    }

    const doneSets = new Map<string, Set<string>>();
    for (const c of completionGroups as { languageId: string; topicId: string }[]) { if (!doneSets.has(c.languageId)) doneSets.set(c.languageId, new Set()); doneSets.get(c.languageId)!.add(c.topicId); }
    const publishedMap = new Map(publishedByLang.map((c) => [c.languageId, c._count._all]));
    const courseCompletion = languages.map((l) => {
      const total = publishedMap.get(l.id) ?? 0;
      const completed = doneSets.get(l.id)?.size ?? 0;
      return { key: l.key, name: l.name, color: l.color, publishedTopics: total, completions: completed, rate: total ? Math.min(100, Math.round((completed / total) * 100)) : 0 };
    });

    const days: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) days.push({ date: iso(new Date(Date.now() - i * DAY)), count: 0 });
    const dayIndex = new Map(days.map((d, i) => [d.date, i]));
    for (const s of recentSubs) { const k = iso(s.createdAt); const at = dayIndex.get(k); if (at !== undefined) days[at].count++; }

    const audit = await this.prisma.adminAuditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 6 });

    return {
      students: { total: totalStudents, active: activeStudents, suspended: suspendedStudents },
      tracks,
      lessons: { published: publishedLessons, total: totalLessons },
      arena: { problems: arenaProblems, published: publishedProblems },
      submissions: { total: legacySubs + arenaSubs + trackSubs + masterySubs, arena: arenaSubs, track: trackSubs, legacy: legacySubs, mastery: masterySubs },
      averageMastery,
      rankedStudents: masteries.length,
      rankDistribution: Object.entries(rankDistribution).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      courseCompletion,
      arenaActivity: days,
      recentAudit: audit.map((a) => ({ id: a.id, adminName: a.adminName, action: a.action, target: a.target, createdAt: a.createdAt })),
    };
  }

  // ------------------------------------------------------------------ students
  async listStudents(query: { q?: string; status?: string; page?: number }) {
    const where: any = { role: 'STUDENT' };
    if (query.q) where.OR = [{ name: { contains: query.q, mode: 'insensitive' } }, { email: { contains: query.q, mode: 'insensitive' } }, { username: { contains: query.q, mode: 'insensitive' } }];
    if (query.status === 'suspended') where.suspended = true;
    if (query.status === 'active') where.suspended = false;
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = 10;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.user.count({ where }),
    ]);
    const ids = users.map((u) => u.id);
    const [arenaSolved, arenaAttempts, trackSubs, legacySubs, masterySubs, masteries] = await Promise.all([
      this.prisma.arenaSubmission.findMany({ where: { userId: { in: ids }, status: 'ACCEPTED' }, select: { userId: true, problemId: true }, distinct: ['userId', 'problemId'] }),
      this.prisma.arenaSubmission.groupBy({ by: ['userId'], where: { userId: { in: ids } }, _count: { _all: true } }),
      this.prisma.trackSubmission.groupBy({ by: ['userId'], where: { userId: { in: ids } }, _count: { _all: true } }),
      this.prisma.submission.groupBy({ by: ['userId'], where: { userId: { in: ids } }, _count: { _all: true } }),
      this.prisma.masterySubmission.groupBy({ by: ['userId'], where: { userId: { in: ids } }, _count: { _all: true } }),
      this.masteryOf(ids),
    ]);
    const solvedBy = new Map<string, number>();
    for (const s of arenaSolved) solvedBy.set(s.userId, (solvedBy.get(s.userId) || 0) + 1);
    const countBy = (rows: any[]) => new Map(rows.map((r) => [r.userId, r._count._all]));
    const att = countBy(arenaAttempts), trk = countBy(trackSubs), leg = countBy(legacySubs), mst = countBy(masterySubs);
    const masteryBy = new Map(masteries.map((m) => [m.userId, m]));

    return {
      total, page, pages: Math.max(1, Math.ceil(total / pageSize)),
      students: users.map((u) => {
        const m = masteryBy.get(u.id);
        const sel = m?.selected;
        return {
          id: u.id, name: u.name, email: u.email, username: u.username, college: u.college, selectedLanguage: u.selectedLanguage,
          xp: u.xp, level: u.level, streak: u.streak, createdAt: u.createdAt, lastActiveDate: u.lastActiveDate, suspended: u.suspended, suspendedReason: u.suspendedReason,
          arenaSolved: solvedBy.get(u.id) ?? 0, arenaAttempts: att.get(u.id) ?? 0,
          submissions: (att.get(u.id) ?? 0) + (trk.get(u.id) ?? 0) + (leg.get(u.id) ?? 0) + (mst.get(u.id) ?? 0),
          mastery: sel?.mastery ?? 0, rank: sel?.rank?.name ?? 'Unranked', rankNameKn: sel?.rank?.nameKn ?? '', trackKey: sel?.key ?? null,
          topicsCompleted: sel?.completedTopics ?? 0, topicsTotal: sel?.totalTopics ?? 0,
        };
      }),
    };
  }

  async studentDetail(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || user.role !== 'STUDENT') throw new NotFoundException({ code: 'STUDENT_NOT_FOUND', message: 'Student not found.' });
    const { passwordHash, ...safe } = user as any;
    const [mastery, achievements, trackProgress, completions, arenaSubs, trackSubs, legacySubs, masterySubs] = await Promise.all([
      this.arena.mastery(id),
      this.prisma.userAchievement.findMany({ where: { userId: id }, include: { achievement: { select: { key: true, title: true, icon: true, tier: true } } }, orderBy: { unlockedAt: 'desc' } }),
      this.prisma.trackProgress.findMany({ where: { userId: id }, select: { languageId: true, status: true, topicId: true, bestMasteryScore: true, masteryPassed: true } }),
      this.prisma.topicCompletion.findMany({ where: { userId: id }, include: { topic: { select: { title: true, slug: true } }, language: { select: { key: true, name: true } } }, orderBy: { completedAt: 'desc' }, take: 20 }),
      this.prisma.arenaSubmission.findMany({ where: { userId: id }, include: { problem: { select: { slug: true, title: true, difficulty: true } } }, orderBy: { createdAt: 'desc' }, take: 15 }),
      this.prisma.trackSubmission.findMany({ where: { userId: id }, include: { problem: { select: { slug: true, title: true } } }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.submission.findMany({ where: { userId: id }, include: { problem: { select: { slug: true, title: true } } }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.masterySubmission.findMany({ where: { userId: id }, include: { problem: { select: { slug: true, title: true } } }, orderBy: { createdAt: 'desc' }, take: 10 }),
    ]);
    const started = new Map<string, number>();
    for (const p of trackProgress) started.set(p.languageId, (started.get(p.languageId) ?? 0) + 1);
    return {
      student: { ...safe, passwordHash: undefined },
      mastery,
      achievements: achievements.map((a) => ({ key: a.achievement.key, title: a.achievement.title, icon: a.achievement.icon, tier: a.achievement.tier, unlockedAt: a.unlockedAt })),
      progress: { startedByLanguage: Object.fromEntries(started), completions: completions.map((c) => ({ title: c.topic.title, slug: c.topic.slug, language: c.language.key, completedAt: c.completedAt, xpAwarded: c.xpAwarded })) },
      submissions: {
        arena: arenaSubs.map((s) => ({ id: s.id, source: 'arena', title: s.problem.title, slug: s.problem.slug, language: s.language, status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, createdAt: s.createdAt })),
        track: trackSubs.map((s) => ({ id: s.id, source: 'track', title: s.problem.title, slug: s.problem.slug, language: s.language, status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, createdAt: s.createdAt })),
        legacy: legacySubs.map((s) => ({ id: s.id, source: 'legacy', title: s.problem.title, slug: s.problem.slug, language: s.language, status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, createdAt: s.createdAt })),
        mastery: masterySubs.map((s) => ({ id: s.id, source: 'mastery', title: s.problem.title, slug: s.problem.slug, language: 'python', status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, createdAt: s.createdAt })),
      },
    };
  }

  async setStudentSuspended(id: string, suspended: boolean, reason: string | undefined, actor: PortalAdmin, ip: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || user.role !== 'STUDENT') throw new NotFoundException({ code: 'STUDENT_NOT_FOUND', message: 'Student not found.' });
    const updated = await this.prisma.user.update({
      where: { id },
      data: suspended ? { suspended: true, suspendedAt: new Date(), suspendedReason: (reason || '').slice(0, 300) || null } : { suspended: false, suspendedAt: null, suspendedReason: null },
    });
    await this.auth.audit(actor.id, suspended ? 'student.suspended' : 'student.reactivated', id, { email: user.email, name: user.name, reason: reason || null }, ip, actor.name);
    return { ok: true, suspended: updated.suspended };
  }

  // ------------------------------------------------------------------ submissions
  async listSubmissions(query: { source?: string; status?: string; page?: number }) {
    const source = query.source || 'arena';
    const page = Math.max(1, Number(query.page) || 1);
    const take = 20;
    const skip = (page - 1) * take;
    const where: any = {};
    if (query.status) where.status = query.status;
    const userSelect = { select: { id: true, name: true, email: true, username: true } };
    if (source === 'arena') {
      const [rows, total] = await Promise.all([
        this.prisma.arenaSubmission.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, include: { user: userSelect, problem: { select: { slug: true, title: true, level: true, difficulty: true } } } }),
        this.prisma.arenaSubmission.count({ where }),
      ]);
      return { source, total, page, pages: Math.max(1, Math.ceil(total / take)), rows: rows.map((s) => ({ id: s.id, student: s.user, problem: s.problem, language: s.language, status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, runtimeMs: s.runtimeMs, createdAt: s.createdAt })) };
    }
    if (source === 'track') {
      const [rows, total] = await Promise.all([
        this.prisma.trackSubmission.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, include: { user: userSelect, problem: { select: { slug: true, title: true, kind: true } } } }),
        this.prisma.trackSubmission.count({ where }),
      ]);
      return { source, total, page, pages: Math.max(1, Math.ceil(total / take)), rows: rows.map((s) => ({ id: s.id, student: s.user, problem: s.problem, language: s.language, status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, runtimeMs: s.runtimeMs, createdAt: s.createdAt })) };
    }
    if (source === 'mastery') {
      const [rows, total] = await Promise.all([
        this.prisma.masterySubmission.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, include: { user: userSelect, problem: { select: { slug: true, title: true } } } }),
        this.prisma.masterySubmission.count({ where }),
      ]);
      return { source, total, page, pages: Math.max(1, Math.ceil(total / take)), rows: rows.map((s) => ({ id: s.id, student: s.user, problem: s.problem, language: 'python', status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, runtimeMs: s.runtimeMs, createdAt: s.createdAt })) };
    }
    if (source === 'legacy') {
      const [rows, total] = await Promise.all([
        this.prisma.submission.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, include: { user: userSelect, problem: { select: { slug: true, title: true } } } }),
        this.prisma.submission.count({ where }),
      ]);
      return { source, total, page, pages: Math.max(1, Math.ceil(total / take)), rows: rows.map((s) => ({ id: s.id, student: s.user, problem: s.problem, language: s.language, status: s.status, passedTests: s.passedTests, totalTests: s.totalTests, runtimeMs: s.runtimeMs, createdAt: s.createdAt })) };
    }
    throw new BadRequestException({ code: 'UNKNOWN_SOURCE', message: 'Unknown submission source.' });
  }

  async submissionDetail(source: string, id: string) {
    const userSelect = { select: { id: true, name: true, email: true, username: true } };
    let row: any = null;
    if (source === 'arena') row = await this.prisma.arenaSubmission.findUnique({ where: { id }, include: { user: userSelect, problem: { select: { slug: true, title: true } } } });
    else if (source === 'track') row = await this.prisma.trackSubmission.findUnique({ where: { id }, include: { user: userSelect, problem: { select: { slug: true, title: true } } } });
    else if (source === 'legacy') row = await this.prisma.submission.findUnique({ where: { id }, include: { user: userSelect, problem: { select: { slug: true, title: true } } } });
    else if (source === 'mastery') row = await this.prisma.masterySubmission.findUnique({ where: { id }, include: { user: userSelect, problem: { select: { slug: true, title: true } } } });
    if (!row) throw new NotFoundException({ code: 'SUBMISSION_NOT_FOUND', message: 'Submission not found.' });
    return { source, ...row };
  }

  // ------------------------------------------------------------------ exams / projects
  async listExams() {
    const [exams, attempts, total, passed, avg] = await Promise.all([
      this.prisma.masteryExam.findMany({ include: { level: { select: { title: true, key: true, order: true } }, _count: { select: { attempts: true } } }, orderBy: { level: { order: 'asc' } } }),
      this.prisma.masteryExamAttempt.findMany({ orderBy: { startedAt: 'desc' }, take: 50, include: { user: { select: { name: true, email: true } }, exam: { select: { title: true } } } }),
      this.prisma.masteryExamAttempt.count(),
      this.prisma.masteryExamAttempt.count({ where: { passed: true } }),
      this.prisma.masteryExamAttempt.aggregate({ _avg: { score: true }, where: { score: { not: null } } }),
    ]);
    return {
      exams: exams.map((e) => ({ id: e.id, title: e.title, level: e.level, durationMinutes: e.durationMinutes, passPercent: e.passPercent, questions: Array.isArray(e.questions) ? (e.questions as any[]).length : 0, published: e.published, attempts: e._count.attempts })),
      attempts: attempts.map((a) => ({ id: a.id, student: a.user, exam: a.exam?.title ?? '', status: a.status, score: a.score, total: a.total, correct: a.correct, passed: a.passed, violations: a.violations, startedAt: a.startedAt, submittedAt: a.submittedAt, durationSeconds: a.durationSeconds })),
      stats: { totalAttempts: total, passed, passRate: total ? Math.round((passed / total) * 100) : 0, averageScore: avg._avg.score !== null ? Math.round(avg._avg.score ?? 0) : null },
      notes: {
        available: 'Python Mastery level examinations (with attempt history and violation counts).',
        missing: 'Module examinations and the final language examination for the five language tracks do not exist yet: there is no exam paper, attempt or grading model for them in this build. They are listed here as not implemented rather than shown with placeholder data.',
      },
    };
  }

  projects() {
    return {
      implemented: false,
      projects: [],
      submissions: [],
      note: 'The project engine is not implemented in this build: there are no project definitions, submissions, evaluation rules or certificates in the database yet. Nothing is displayed here to avoid placeholder data. This page will list language-specific module projects, their automated evaluation results and issued certificates as soon as those tables exist.',
    };
  }

  // ------------------------------------------------------------------ analytics
  async analytics() {
    const since14 = new Date(Date.now() - 14 * DAY);
    const [languages, progress, topics, completions, arenaProblems, arenaSubs, trackSubs, ids] = await Promise.all([
      this.prisma.language.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.trackProgress.findMany({ select: { userId: true, languageId: true, topicId: true, bestMasteryScore: true, masteryPassed: true, status: true } }),
      this.prisma.trackTopic.findMany({ where: { published: true }, select: { id: true, title: true, titleKn: true, slug: true, languageId: true, order: true } }),
      this.prisma.topicCompletion.findMany({ select: { userId: true, languageId: true, topicId: true } }),
      this.prisma.arenaProblem.findMany({ select: { id: true, slug: true, title: true, difficulty: true, level: true, tags: true } }),
      this.prisma.arenaSubmission.findMany({ select: { problemId: true, status: true, createdAt: true, userId: true } }),
      this.prisma.trackSubmission.findMany({ where: { createdAt: { gte: since14 } }, select: { createdAt: true } }),
      this.studentIds(),
    ]);

    const topicById = new Map(topics.map((t) => [t.id, t]));
    const langById = new Map(languages.map((l) => [l.id, l]));

    // mastery per language across students (arena mastery already computed per student)
    const masteries = await this.masteryOf(ids);
    const languageMastery = languages.map((l) => {
      const vals = masteries.map((m) => m.languages?.find((x: any) => x.key === l.key)).filter(Boolean) as any[];
      const startedUsers = new Set(progress.filter((p) => p.languageId === l.id).map((p) => p.userId)).size;
      const publishedTopics = topics.filter((t) => t.languageId === l.id).length;
      const done = completions.filter((c) => c.languageId === l.id).length;
      return {
        key: l.key, name: l.name, color: l.color,
        averageMastery: vals.length ? Math.round(vals.reduce((a, b) => a + (b.mastery || 0), 0) / vals.length) : 0,
        studentsStarted: startedUsers,
        publishedTopics,
        completions: done,
        completionRate: publishedTopics ? Math.min(100, Math.round((done / publishedTopics) * 100)) : 0,
      };
    });

    // weak topics: lowest average mastery-test score with at least one attempt
    const byTopic = new Map<string, { attempts: number; scoreSum: number; passed: number; started: number }>();
    for (const p of progress) {
      const row = byTopic.get(p.topicId) || { attempts: 0, scoreSum: 0, passed: 0, started: 0 };
      row.started++;
      if (p.bestMasteryScore > 0 || p.masteryPassed) { row.attempts++; row.scoreSum += p.bestMasteryScore; if (p.masteryPassed) row.passed++; }
      byTopic.set(p.topicId, row);
    }
    const weakTopics = Array.from(byTopic.entries())
      .filter(([id, r]) => r.attempts > 0 && topicById.has(id))
      .map(([id, r]) => ({ topicId: id, title: topicById.get(id)!.title, slug: topicById.get(id)!.slug, language: langById.get(topicById.get(id)!.languageId)?.key ?? '', averageScore: Math.round(r.scoreSum / r.attempts), passRate: Math.round((r.passed / r.attempts) * 100), attempts: r.attempts }))
      .filter((w) => w.averageScore < 100 || w.passRate < 100)
      .sort((a, b) => a.averageScore - b.averageScore || a.passRate - b.passRate)
      .slice(0, 10);

    // popular lessons: most started, then most completed
    const completedByTopic = new Map<string, number>();
    for (const c of completions) completedByTopic.set(c.topicId, (completedByTopic.get(c.topicId) ?? 0) + 1);
    const popularLessons = Array.from(byTopic.entries())
      .filter(([id]) => topicById.has(id))
      .map(([id, r]) => ({ topicId: id, title: topicById.get(id)!.title, slug: topicById.get(id)!.slug, language: langById.get(topicById.get(id)!.languageId)?.key ?? '', started: r.started, completed: completedByTopic.get(id) ?? 0, completionRate: r.started ? Math.round(((completedByTopic.get(id) ?? 0) / r.started) * 100) : 0 }))
      .sort((a, b) => b.started - a.started || b.completed - a.completed)
      .slice(0, 10);

    // arena performance
    const probById = new Map(arenaProblems.map((p) => [p.id, p]));
    const diffAgg: Record<string, { attempts: number; accepted: number }> = {};
    const perProblem = new Map<string, { attempts: number; accepted: number }>();
    for (const s of arenaSubs) {
      const p = probById.get(s.problemId);
      const d = p?.difficulty ?? 'UNKNOWN';
      diffAgg[d] = diffAgg[d] || { attempts: 0, accepted: 0 };
      diffAgg[d].attempts++;
      if (s.status === 'ACCEPTED') diffAgg[d].accepted++;
      const row = perProblem.get(s.problemId) || { attempts: 0, accepted: 0 };
      row.attempts++;
      if (s.status === 'ACCEPTED') row.accepted++;
      perProblem.set(s.problemId, row);
    }
    const hardest = Array.from(perProblem.entries())
      .filter(([id]) => probById.has(id))
      .map(([id, r]) => ({ slug: probById.get(id)!.slug, title: probById.get(id)!.title, difficulty: probById.get(id)!.difficulty, level: probById.get(id)!.level, attempts: r.attempts, accepted: r.accepted, acceptanceRate: Math.round((r.accepted / r.attempts) * 100) }))
      .sort((a, b) => a.acceptanceRate - b.acceptanceRate || b.attempts - a.attempts)
      .slice(0, 10);

    const tagAgg: Record<string, { attempts: number; accepted: number }> = {};
    for (const s of arenaSubs) {
      const p = probById.get(s.problemId);
      if (!p) continue;
      for (const tag of (p.tags as string[]) || []) {
        tagAgg[tag] = tagAgg[tag] || { attempts: 0, accepted: 0 };
        tagAgg[tag].attempts++;
        if (s.status === 'ACCEPTED') tagAgg[tag].accepted++;
      }
    }
    const weakTags = Object.entries(tagAgg).map(([tag, r]) => ({ tag, attempts: r.attempts, accepted: r.accepted, acceptanceRate: Math.round((r.accepted / r.attempts) * 100) })).filter((t) => t.attempts >= 1).sort((a, b) => a.acceptanceRate - b.acceptanceRate).slice(0, 10);

    const days: { date: string; arena: number; track: number }[] = [];
    for (let i = 13; i >= 0; i--) days.push({ date: iso(new Date(Date.now() - i * DAY)), arena: 0, track: 0 });
    const idx = new Map(days.map((d, i) => [d.date, i]));
    for (const s of arenaSubs) { if (s.createdAt >= since14) { const at = idx.get(iso(s.createdAt)); if (at !== undefined) days[at].arena++; } }
    for (const s of trackSubs) { const at = idx.get(iso(s.createdAt)); if (at !== undefined) days[at].track++; }

    const activeStudents = new Set([...arenaSubs.map((s) => s.userId), ...progress.map((p) => p.userId)]).size;

    return {
      languageMastery,
      weakTopics,
      popularLessons,
      problemPerformance: {
        byDifficulty: Object.entries(diffAgg).map(([difficulty, r]) => ({ difficulty, attempts: r.attempts, accepted: r.accepted, acceptanceRate: Math.round((r.accepted / r.attempts) * 100) })),
        hardestProblems: hardest,
        weakTags,
      },
      activity: days,
      activeStudents,
      totals: { arenaSubmissions: arenaSubs.length, trackSubmissions: trackSubs.length, trackedProgress: progress.length },
    };
  }

  // ------------------------------------------------------------------ settings
  async getSettings() {
    const row = await this.prisma.setting.findUnique({ where: { key: 'portal' } });
    const v: any = row?.value || {};
    return { registrationOpen: v.registrationOpen !== false, arenaEnabled: v.arenaEnabled !== false, updatedAt: row?.updatedAt ?? null };
  }

  async updateSettings(dto: { registrationOpen?: boolean; arenaEnabled?: boolean }, actor: PortalAdmin, ip: string) {
    const current = await this.getSettings();
    const next = {
      registrationOpen: dto.registrationOpen === undefined ? current.registrationOpen : !!dto.registrationOpen,
      arenaEnabled: dto.arenaEnabled === undefined ? current.arenaEnabled : !!dto.arenaEnabled,
    };
    const row = await this.prisma.setting.upsert({ where: { key: 'portal' }, create: { key: 'portal', value: next }, update: { value: next } });
    await this.auth.audit(actor.id, 'settings.updated', 'portal', next, ip, actor.name);
    return { ...next, updatedAt: row.updatedAt };
  }
}
