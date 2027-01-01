import { BadRequestException, ConflictException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JudgeService } from '../judge/judge.service';
import { CertificatesService } from './certificates.service';
import { EXAM_LANGS, normText, normToken } from './exams.util';

@Injectable()
export class ExamsService {
  private readonly log = new Logger('FinalExams');
  constructor(private readonly prisma: PrismaService, private readonly judge: JudgeService, private readonly certs: CertificatesService) {}

  private async loadExam(slug: string) {
    const exam = await this.prisma.finalExam.findUnique({
      where: { slug },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          include: { arenaProblem: { include: { tests: { orderBy: { order: 'asc' } } } } },
        },
      },
    });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    return exam;
  }

  /** Server-side eligibility: curriculum completion (optionally all tracks), track certificates, attempt limits. */
  async eligibility(userId: string, exam: any) {
    const reasons: string[] = [];
    if (!exam.published) reasons.push('EXAM_NOT_PUBLISHED');

    const langs = await this.prisma.language.findMany({ orderBy: { order: 'asc' }, select: { key: true } });
    const requiredLangs = !exam.requiresTopicsOf ? [] : exam.requiresTopicsOf === 'ALL' ? langs.map((l) => l.key) : [exam.requiresTopicsOf];

    let topicsTotal = 0;
    let topicsDone = 0;
    const incompleteTracks: { lang: string; done: number; total: number }[] = [];
    for (const lang of requiredLangs) {
      const topics = await this.prisma.trackTopic.findMany({ where: { languageId: `lang--${lang}`, published: true }, select: { id: true } });
      const ids = topics.map((t) => t.id);
      const done = ids.length ? await this.prisma.topicCompletion.count({ where: { userId, topicId: { in: ids } } }) : 0;
      topicsTotal += ids.length;
      topicsDone += Math.min(done, ids.length);
      if (done < ids.length) incompleteTracks.push({ lang, done, total: ids.length });
    }
    if (incompleteTracks.length) reasons.push('TRACK_CURRICULUM_INCOMPLETE');

    let missingCerts: string[] = [];
    if (exam.requiresCertsOf === 'ALL') {
      const trackScopes = langs.map((l) => l.key);
      const held = await this.prisma.certificate.findMany({ where: { userId, scope: { in: trackScopes }, status: 'VALID' }, select: { scope: true } });
      const set = new Set(held.map((h) => h.scope));
      missingCerts = trackScopes.filter((s) => !set.has(s));
      if (missingCerts.length) reasons.push('TRACK_CERTIFICATES_MISSING');
    }

    const attempts = await this.prisma.finalExamAttempt.findMany({ where: { userId, examId: exam.id }, select: { status: true, passed: true, percent: true } });
    const used = attempts.filter((a) => a.status !== 'IN_PROGRESS').length;
    const passed = attempts.some((a) => a.passed);
    const attemptsLeft = Math.max(0, exam.maxAttempts - used);
    if (!passed && attemptsLeft === 0) reasons.push('ATTEMPTS_EXHAUSTED');

    const cert = await this.prisma.certificate.findUnique({ where: { userId_scope: { userId, scope: exam.scope } } });
    return {
      eligible: reasons.length === 0,
      reasons,
      topicsDone,
      topicsTotal,
      incompleteTracks,
      missingCerts,
      attemptsUsed: used,
      attemptsLeft,
      maxAttempts: exam.maxAttempts,
      passed,
      bestPercent: attempts.reduce((m, a) => Math.max(m, a.percent || 0), 0),
      certificate: cert ? { code: cert.code, status: cert.status, verifyUrl: this.certs.verifyUrl(cert.code) } : null,
    };
  }

  async list(userId: string) {
    const exams = await this.prisma.finalExam.findMany({ where: { published: true, archivedAt: null }, orderBy: [{ kind: 'asc' }, { createdAt: 'asc' }] });
    const out = [];
    for (const e of exams) {
      const el = await this.eligibility(userId, e);
      out.push({
        slug: e.slug, kind: e.kind, scope: e.scope, languageKey: e.languageKey, title: e.title, titleKn: e.titleKn, description: e.description,
        durationMin: e.durationMin, passPercent: e.passPercent, maxAttempts: e.maxAttempts, eligibility: el,
      });
    }
    return out;
  }

  private publicQuestion(q: any) {
    const base: any = { id: q.id, order: q.order, kind: q.kind, prompt: q.prompt, promptKn: q.promptKn, points: q.points };
    if (q.kind === 'MCQ') base.options = Array.isArray(q.options) ? q.options : [];
    if (q.kind === 'CODING') {
      base.language = q.language;
      base.timeLimitMs = q.timeLimitMs ?? q.arenaProblem?.timeLimitMs ?? 3000;
      if (q.arenaProblem) {
        const p = q.arenaProblem;
        base.problem = { slug: p.slug, title: p.title, level: p.level, difficulty: p.difficulty, statement: p.statement, constraints: p.constraints, examples: p.examples, testsCount: p.tests.length };
        base.starterCode = q.language === 'any' ? p.starterCode : (p.starterCode?.[q.language] ?? '');
      }
    }
    return base;
  }

  async detail(userId: string, slug: string) {
    const exam = await this.loadExam(slug);
    if (!exam.published || exam.archivedAt) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    const el = await this.eligibility(userId, exam);
    const active = await this.prisma.finalExamAttempt.findFirst({ where: { userId, examId: exam.id, status: 'IN_PROGRESS' }, orderBy: { startedAt: 'desc' } });
    let activeAttempt: any = null;
    if (active) {
      if (active.expiresAt.getTime() < Date.now()) {
        await this.prisma.finalExamAttempt.update({ where: { id: active.id }, data: { status: 'EXPIRED', submittedAt: new Date() } });
      } else {
        activeAttempt = { id: active.id, startedAt: active.startedAt, expiresAt: active.expiresAt, remainingSec: Math.max(0, Math.floor((active.expiresAt.getTime() - Date.now()) / 1000)) };
      }
    }
    return {
      exam: { slug: exam.slug, kind: exam.kind, scope: exam.scope, languageKey: exam.languageKey, title: exam.title, titleKn: exam.titleKn, description: exam.description, durationMin: exam.durationMin, passPercent: exam.passPercent, maxAttempts: exam.maxAttempts },
      questions: exam.questions.map((q) => this.publicQuestion(q)),
      totalPoints: exam.questions.reduce((s, q) => s + q.points, 0),
      eligibility: el,
      activeAttempt,
    };
  }

  async start(userId: string, slug: string) {
    const exam = await this.loadExam(slug);
    if (!exam.published || exam.archivedAt) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    const el = await this.eligibility(userId, exam);
    if (el.passed) throw new ConflictException({ code: 'EXAM_ALREADY_PASSED', message: 'You already passed this final examination.' });
    if (el.reasons.includes('TRACK_CURRICULUM_INCOMPLETE') || el.reasons.includes('TRACK_CERTIFICATES_MISSING') || el.reasons.includes('EXAM_NOT_PUBLISHED')) {
      throw new ForbiddenException({ code: 'EXAM_NOT_ELIGIBLE', message: 'You are not eligible for this final examination yet.', ...el });
    }
    if (el.attemptsLeft <= 0) throw new ForbiddenException({ code: 'EXAM_ATTEMPTS_EXHAUSTED', message: 'No attempts left for this examination.', ...el });

    const active = await this.prisma.finalExamAttempt.findFirst({ where: { userId, examId: exam.id, status: 'IN_PROGRESS' }, orderBy: { startedAt: 'desc' } });
    if (active) {
      if (active.expiresAt.getTime() > Date.now()) {
        return { attemptId: active.id, startedAt: active.startedAt, expiresAt: active.expiresAt, remainingSec: Math.floor((active.expiresAt.getTime() - Date.now()) / 1000), resumed: true };
      }
      await this.prisma.finalExamAttempt.update({ where: { id: active.id }, data: { status: 'EXPIRED', submittedAt: new Date() } });
    }
    const now = new Date();
    const totalPoints = exam.questions.reduce((s, q) => s + q.points, 0);
    try {
      const attempt = await this.prisma.finalExamAttempt.create({ data: { examId: exam.id, userId, startedAt: now, expiresAt: new Date(now.getTime() + exam.durationMin * 60000), totalPoints } });
      return { attemptId: attempt.id, startedAt: attempt.startedAt, expiresAt: attempt.expiresAt, remainingSec: exam.durationMin * 60, resumed: false };
    } catch (e: any) {
      // concurrent start → return the attempt that won the race
      const again = await this.prisma.finalExamAttempt.findFirst({ where: { userId, examId: exam.id, status: 'IN_PROGRESS' }, orderBy: { startedAt: 'desc' } });
      if (again) return { attemptId: again.id, startedAt: again.startedAt, expiresAt: again.expiresAt, remainingSec: Math.max(0, Math.floor((again.expiresAt.getTime() - Date.now()) / 1000)), resumed: true };
      throw e;
    }
  }

  async submit(userId: string, slug: string, body: any) {
    const exam = await this.loadExam(slug);
    const attemptId = String(body?.attemptId || '');
    const attempt = await this.prisma.finalExamAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt || attempt.userId !== userId || attempt.examId !== exam.id) throw new NotFoundException({ code: 'ATTEMPT_NOT_FOUND', message: 'Exam attempt not found' });
    if (attempt.status !== 'IN_PROGRESS') throw new ConflictException({ code: 'EXAM_ATTEMPT_CLOSED', message: 'This attempt has already been submitted.' });

    const now = new Date();
    if (now.getTime() > attempt.expiresAt.getTime() + 15000) {
      await this.prisma.finalExamAttempt.update({ where: { id: attempt.id }, data: { status: 'EXPIRED', submittedAt: now, score: 0, totalPoints: attempt.totalPoints, percent: 0, passed: false } });
      throw new ConflictException({ code: 'EXAM_EXPIRED', message: 'Time is up. This attempt was closed and cannot be submitted.' });
    }

    const incoming = Array.isArray(body?.answers) ? body.answers.slice(0, 200) : [];
    const byQ = new Map<string, any>();
    for (const a of incoming) if (a && typeof a.questionId === 'string') byQ.set(a.questionId, a);

    const graded: any[] = [];
    let score = 0;
    let total = 0;
    for (const q of exam.questions) {
      total += q.points;
      const a = byQ.get(q.id);
      let verdict = 'WRONG';
      let awarded = 0;
      const extra: any = {};

      if (q.kind === 'MCQ') {
        if (a && String(a.answer ?? '').trim() === String(q.answer ?? '')) { verdict = 'CORRECT'; awarded = q.points; }
      } else if (q.kind === 'OUTPUT') {
        if (a && normText(a.answer) === normText(q.answer)) { verdict = 'CORRECT'; awarded = q.points; }
      } else if (q.kind === 'DEBUG') {
        if (a && normToken(a.answer) === normToken(q.answer)) { verdict = 'CORRECT'; awarded = q.points; }
      } else if (q.kind === 'CODING') {
        const lang = q.language === 'any' ? String(a?.language || '') : String(q.language || '');
        const source = String(a?.sourceCode ?? '');
        if (!a || !source.trim()) {
          verdict = 'UNANSWERED';
        } else if (!(EXAM_LANGS as readonly string[]).includes(lang)) {
          extra.error = 'Unsupported or missing language for this coding task.';
        } else if (source.length > 20000) {
          extra.error = 'Source code exceeds the 20 000 character limit.';
        } else if (!q.arenaProblem || q.arenaProblem.tests.length === 0) {
          extra.error = 'Reference tests unavailable.';
        } else {
          try {
            const tests = q.arenaProblem.tests.map((t) => ({ input: t.input, expected: t.expectedOutput }));
            const ev: any = await this.judge.evaluateCode(lang as any, source, tests, { timeLimitMs: q.timeLimitMs ?? q.arenaProblem.timeLimitMs ?? 3000, memoryLimitMb: 256 });
            const passed = ev.results.filter((r: any) => r.status === 'ACCEPTED').length;
            extra.passedTests = passed;
            extra.totalTests = tests.length;
            if (ev.compileOutput && passed === 0) extra.compileOutput = String(ev.compileOutput).slice(0, 500);
            if (passed === tests.length) {
              verdict = 'CORRECT';
              awarded = q.points;
            } else {
              extra.status = ev.results.find((r: any) => r.status !== 'ACCEPTED')?.status ?? 'WRONG_ANSWER';
            }
          } catch (e: any) {
            extra.error = String(e?.message || 'judge error').slice(0, 200);
          }
        }
      }

      score += awarded;
      graded.push({ questionId: q.id, order: q.order, kind: q.kind, verdict, awarded, points: q.points, ...extra, ...(q.explanation ? { explanation: q.explanation } : {}) });
    }

    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    const passPercent = exam.passPercent;
    const passed = percent >= passPercent;
    const updated = await this.prisma.finalExamAttempt.update({
      where: { id: attempt.id },
      data: { status: 'SUBMITTED', submittedAt: now, score, totalPoints: total, percent, passed, answers: graded as any },
    });

    let certificate: any = null;
    if (passed) {
      try {
        const r = await this.certs.issueForExam(userId, exam as any, updated);
        certificate = { code: r.certificate.code, status: r.certificate.status, created: r.created, verifyUrl: this.certs.verifyUrl(r.certificate.code), pdfUrl: `/api/v1/verify/${r.certificate.code}/pdf` };
      } catch (e: any) {
        this.log.error(`Certificate issuance failed for user ${userId} exam ${exam.slug}: ${e?.message}`);
      }
    }

    return { attemptId: updated.id, score, totalPoints: total, percent, passed, passPercent, breakdown: graded, certificate };
  }

  async myAttempts(userId: string, slug: string) {
    const exam = await this.prisma.finalExam.findUnique({ where: { slug }, select: { id: true } });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    const rows = await this.prisma.finalExamAttempt.findMany({ where: { userId, examId: exam.id }, orderBy: { startedAt: 'desc' }, take: 20 });
    return rows.map((a) => ({ id: a.id, startedAt: a.startedAt, submittedAt: a.submittedAt, status: a.status, score: a.score, totalPoints: a.totalPoints, percent: a.percent, passed: a.passed, breakdown: a.status === 'SUBMITTED' ? a.answers : null }));
  }
}
