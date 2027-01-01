import { BadRequestException, ConflictException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EXAM_LANGS } from './exams.util';

type Actor = { id: string; name: string };

/** Rules enforced for every exam definition. */
export const EXAM_RULES = {
  minQuestions: 3,
  maxQuestions: 60,
  minPoints: 1,
  maxPoints: 20,
  minTotalPoints: 3,
  passMin: 1,
  passMax: 100,
  durationMin: 5,
  durationMax: 240,
  attemptsMin: 1,
  attemptsMax: 10,
} as const;

const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,40}$/;
const KINDS = ['MCQ', 'OUTPUT', 'DEBUG', 'CODING'];
const trim = (v: any, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max + 1) : '');
const int = (v: any): number | null => (Number.isInteger(Number(v)) ? Number(v) : null);

type CleanQuestion = {
  order: number; kind: string; prompt: string; promptKn: string | null; options: string[] | null; answer: string | null;
  explanation: string | null; points: number; language: string | null; arenaProblemId: string | null;
};

@Injectable()
export class ExamAdminService {
  constructor(private readonly prisma: PrismaService) {}

  private async audit(actor: Actor, action: string, target: string, detail: any, ip?: string) {
    await this.prisma.adminAuditLog.create({ data: { adminId: actor.id, adminName: actor.name, action, target, detail, ip: ip ?? null } });
  }

  private mapExam(e: any, extras: any = {}) {
    return {
      id: e.id, slug: e.slug, kind: e.kind, scope: e.scope, languageKey: e.languageKey, title: e.title, titleKn: e.titleKn, description: e.description,
      durationMin: e.durationMin, passPercent: e.passPercent, maxAttempts: e.maxAttempts, requiresTopicsOf: e.requiresTopicsOf, requiresCertsOf: e.requiresCertsOf,
      published: e.published, archivedAt: e.archivedAt, createdAt: e.createdAt, updatedAt: e.updatedAt,
      status: e.archivedAt ? 'ARCHIVED' : e.published ? 'PUBLISHED' : 'DRAFT', ...extras,
    };
  }

  async list() {
    const [exams, certCounts] = await Promise.all([
      this.prisma.finalExam.findMany({
        orderBy: [{ archivedAt: 'asc' }, { createdAt: 'asc' }],
        include: { questions: { select: { points: true, kind: true } }, _count: { select: { attempts: true } } },
      }),
      this.prisma.certificate.groupBy({ by: ['scope'], _count: { _all: true } }),
    ]);
    const certMap = new Map(certCounts.map((c) => [c.scope, c._count._all]));
    return exams.map((e) => this.mapExam(e, {
      questionCount: e.questions.length,
      totalPoints: e.questions.reduce((s, q) => s + q.points, 0),
      attempts: e._count.attempts,
      certificatesIssued: certMap.get(e.scope) ?? 0,
    }));
  }

  async detail(id: string) {
    const e = await this.prisma.finalExam.findUnique({
      where: { id },
      include: { questions: { orderBy: { order: 'asc' }, include: { arenaProblem: { select: { slug: true, title: true } } } } },
    });
    if (!e) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    return this.mapExam(e, {
      questions: e.questions.map((q) => ({
        id: q.id, order: q.order, kind: q.kind, prompt: q.prompt, promptKn: q.promptKn, options: q.options, answer: q.answer, explanation: q.explanation,
        points: q.points, language: q.language, arenaProblemSlug: q.arenaProblem?.slug ?? null, arenaProblemTitle: q.arenaProblem?.title ?? null,
      })),
    });
  }

  private validateMeta(dto: any, opts: { creating: boolean; existingId?: string; existingSlug?: string }): Promise<string[]> {
    return (async () => {
      const errors: string[] = [];
      const kind = dto.kind;
      if (!['TRACK', 'DSA'].includes(kind)) errors.push('kind must be TRACK or DSA.');
      const langs = (await this.prisma.language.findMany({ select: { key: true } })).map((l) => l.key);
      const langKey = dto.languageKey ?? null;
      let scope = String(dto.scope ?? '').trim();
      if (kind === 'DSA') {
        if (scope !== 'DSA') errors.push('DSA exams must use scope "DSA".');
        if (langKey) errors.push('DSA exams must not define a languageKey.');
      } else if (kind === 'TRACK') {
        if (!EXAM_LANGS.includes(langKey)) errors.push(`TRACK exams need languageKey in: ${EXAM_LANGS.join(', ')}.`);
        if (scope !== langKey) errors.push('TRACK exam scope must equal its languageKey.');
      }
      if (opts.creating) {
        const slug = String(dto.slug ?? '').trim();
        if (!SLUG_RE.test(slug)) errors.push('slug must be 3–41 chars of lowercase letters, digits and dashes.');
        if (await this.prisma.finalExam.findUnique({ where: { slug } })) errors.push(`slug "${slug}" already exists.`);
      } else {
        if (dto.slug !== undefined && dto.slug !== opts.existingSlug) errors.push('slug cannot be changed after creation.');
        if (scope && scope !== (await this.prisma.finalExam.findUnique({ where: { id: opts.existingId! }, select: { scope: true } }))?.scope) errors.push('scope cannot be changed after creation.');
      }
      const title = trim(dto.title, 120);
      if (!title) errors.push('title is required (max 120 chars).');
      if (trim(dto.description ?? '', 600) === '' && (dto.description ?? '').length > 0) errors.push('description too long.');
      const duration = int(dto.durationMin);
      if (duration === null || duration < EXAM_RULES.durationMin || duration > EXAM_RULES.durationMax) errors.push(`durationMin must be an integer between ${EXAM_RULES.durationMin} and ${EXAM_RULES.durationMax}.`);
      const pass = int(dto.passPercent);
      if (pass === null || pass < EXAM_RULES.passMin || pass > EXAM_RULES.passMax) errors.push(`passPercent must be an integer between ${EXAM_RULES.passMin} and ${EXAM_RULES.passMax}.`);
      const attempts = int(dto.maxAttempts);
      if (attempts === null || attempts < EXAM_RULES.attemptsMin || attempts > EXAM_RULES.attemptsMax) errors.push(`maxAttempts must be an integer between ${EXAM_RULES.attemptsMin} and ${EXAM_RULES.attemptsMax}.`);
      const rt = dto.requiresTopicsOf ?? null;
      if (rt !== null && rt !== 'ALL' && !langs.includes(rt)) errors.push(`requiresTopicsOf must be empty, "ALL" or a language key (${langs.join(', ')}).`);
      const rc = dto.requiresCertsOf ?? null;
      if (rc !== null && rc !== 'ALL') errors.push('requiresCertsOf must be empty or "ALL".');
      if (dto.titleKn !== undefined && trim(dto.titleKn, 160).length > 160) errors.push('titleKn is too long (max 160).');
      return errors;
    })();
  }

  private async validateQuestions(questions: any[]): Promise<{ errors: string[]; clean: CleanQuestion[] }> {
    const errors: string[] = [];
    const clean: CleanQuestion[] = [];
    if (!Array.isArray(questions)) return { errors: ['questions must be an array.'], clean };
    if (questions.length > EXAM_RULES.maxQuestions) errors.push(`At most ${EXAM_RULES.maxQuestions} questions are allowed.`);
    for (const [i, raw] of questions.entries()) {
      const n = i + 1;
      const q = raw || {};
      const kind = String(q.kind || '');
      if (!KINDS.includes(kind)) { errors.push(`Q${n}: kind must be one of ${KINDS.join(', ')}.`); continue; }
      const prompt = trim(q.prompt, 2000);
      if (!prompt) errors.push(`Q${n}: prompt is required.`);
      if (prompt.length > 2000) errors.push(`Q${n}: prompt is too long (max 2000).`);
      const points = q.points === undefined ? (kind === 'MCQ' ? 1 : kind === 'CODING' ? 6 : 2) : int(q.points);
      if (points === null || points < EXAM_RULES.minPoints || points > EXAM_RULES.maxPoints) errors.push(`Q${n}: points must be an integer between ${EXAM_RULES.minPoints} and ${EXAM_RULES.maxPoints}.`);
      const promptKn = q.promptKn ? trim(q.promptKn, 2000) : null;
      const explanation = q.explanation ? trim(q.explanation, 1000) : null;

      let options: string[] | null = null;
      let answer: string | null = null;
      let language: string | null = null;
      let arenaProblemId: string | null = null;

      if (kind === 'MCQ') {
        const opts = Array.isArray(q.options) ? q.options.map((o: any) => trim(String(o ?? ''), 200)) : [];
        if (opts.length < 2 || opts.length > 6) errors.push(`Q${n}: MCQ needs 2–6 options.`);
        else if (opts.some((o: string) => !o)) errors.push(`Q${n}: MCQ options must not be empty.`);
        const idx = int(q.answer);
        if (idx === null || idx < 0 || idx >= opts.length) errors.push(`Q${n}: answer must be the 0-based index of a correct option.`);
        options = opts;
        answer = String(idx);
      } else if (kind === 'OUTPUT' || kind === 'DEBUG') {
        answer = trim(q.answer, 2000);
        if (!answer) errors.push(`Q${n}: ${kind} questions need the expected answer.`);
      } else if (kind === 'CODING') {
        language = String(q.language || 'python');
        if (![...EXAM_LANGS, 'any'].includes(language)) errors.push(`Q${n}: language must be one of ${[...EXAM_LANGS, 'any'].join(', ')}.`);
        const slug = String(q.arenaProblemSlug ?? q.arenaProblemId ?? '').trim();
        if (!slug) errors.push(`Q${n}: CODING questions need an Arena problem slug.`);
        else {
          const p = await this.prisma.arenaProblem.findUnique({ where: { slug }, select: { id: true, _count: { select: { tests: true } } } });
          if (!p) errors.push(`Q${n}: Arena problem "${slug}" does not exist.`);
          else if (p._count.tests === 0) errors.push(`Q${n}: Arena problem "${slug}" has no test cases.`);
          else arenaProblemId = p.id;
        }
      }
      clean.push({ order: i, kind, prompt, promptKn, options, answer, explanation, points: points ?? 1, language, arenaProblemId });
    }
    return { errors, clean };
  }

  private completeness(exam: any, questions: { kind: string; points: number }[]): string[] {
    const errors: string[] = [];
    if (questions.length < EXAM_RULES.minQuestions) errors.push(`At least ${EXAM_RULES.minQuestions} questions are required (currently ${questions.length}).`);
    if (questions.length > EXAM_RULES.maxQuestions) errors.push(`At most ${EXAM_RULES.maxQuestions} questions are allowed.`);
    const total = questions.reduce((s, q) => s + (q.points || 0), 0);
    if (total < EXAM_RULES.minTotalPoints) errors.push(`Total points must be at least ${EXAM_RULES.minTotalPoints} (currently ${total}).`);
    if (!questions.some((q) => q.kind === 'CODING')) errors.push('At least one CODING question is required so students demonstrate coding ability.');
    if (!questions.some((q) => q.kind === 'MCQ' || q.kind === 'OUTPUT' || q.kind === 'DEBUG')) errors.push('At least one theory question (MCQ / OUTPUT / DEBUG) is required.');
    if (exam.passPercent < EXAM_RULES.passMin || exam.passPercent > EXAM_RULES.passMax) errors.push('passPercent is out of range.');
    return errors;
  }

  private questionRows(slug: string, clean: CleanQuestion[]) {
    return clean.map((q, i) => ({
      id: `feq--${slug}--${i}`, order: i, kind: q.kind, prompt: q.prompt, promptKn: q.promptKn, options: q.options ?? undefined,
      answer: q.answer, explanation: q.explanation, points: q.points, language: q.language, arenaProblemId: q.arenaProblemId, starterCode: null, timeLimitMs: null,
    }));
  }

  async create(dto: any, actor: Actor, ip?: string) {
    const metaErrors = await this.validateMeta(dto, { creating: true });
    const qv = await this.validateQuestions(Array.isArray(dto.questions) ? dto.questions : []);
    const errors = [...metaErrors, ...qv.errors];
    if (errors.length) throw new BadRequestException({ code: 'EXAM_VALIDATION_FAILED', errors });
    if (dto.published) {
      const comp = this.completeness({ passPercent: int(dto.passPercent) }, qv.clean);
      if (comp.length) throw new UnprocessableEntityException({ code: 'EXAM_INVALID', errors: comp });
    }
    const slug = String(dto.slug).trim().toLowerCase();
    const exam = await this.prisma.finalExam.create({
      data: {
        slug, kind: dto.kind, scope: dto.kind === 'DSA' ? 'DSA' : dto.languageKey, languageKey: dto.kind === 'DSA' ? null : dto.languageKey,
        title: trim(dto.title, 120), titleKn: dto.titleKn ? trim(dto.titleKn, 160) : null, description: trim(dto.description ?? '', 600),
        durationMin: int(dto.durationMin)!, passPercent: int(dto.passPercent)!, maxAttempts: int(dto.maxAttempts)!,
        requiresTopicsOf: dto.requiresTopicsOf ?? null, requiresCertsOf: dto.requiresCertsOf ?? null, published: !!dto.published,
        questions: qv.clean.length ? { create: this.questionRows(slug, qv.clean) } : undefined,
      },
    });
    await this.audit(actor, 'exam.created', slug, { kind: exam.kind, questions: qv.clean.length }, ip);
    return this.detail(exam.id);
  }

  async update(id: string, dto: any, actor: Actor, ip?: string) {
    const exam = await this.prisma.finalExam.findUnique({ where: { id }, include: { questions: { select: { kind: true, points: true } } } });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    const merged = {
      kind: dto.kind ?? exam.kind, scope: dto.scope ?? exam.scope, languageKey: dto.languageKey !== undefined ? dto.languageKey : exam.languageKey,
      title: dto.title ?? exam.title, titleKn: dto.titleKn !== undefined ? dto.titleKn : exam.titleKn, description: dto.description ?? exam.description,
      durationMin: dto.durationMin ?? exam.durationMin, passPercent: dto.passPercent ?? exam.passPercent, maxAttempts: dto.maxAttempts ?? exam.maxAttempts,
      requiresTopicsOf: dto.requiresTopicsOf !== undefined ? dto.requiresTopicsOf : exam.requiresTopicsOf,
      requiresCertsOf: dto.requiresCertsOf !== undefined ? dto.requiresCertsOf : exam.requiresCertsOf, slug: exam.slug, published: dto.published ?? exam.published,
    };
    const metaErrors = await this.validateMeta(merged, { creating: false, existingId: id, existingSlug: exam.slug });
    let qv: { errors: string[]; clean: CleanQuestion[] } | null = null;
    if (dto.questions !== undefined) qv = await this.validateQuestions(dto.questions);
    const errors = [...metaErrors, ...(qv?.errors ?? [])];
    if (errors.length) throw new BadRequestException({ code: 'EXAM_VALIDATION_FAILED', errors });

    const finalQuestions = qv ? qv.clean.map((q) => ({ kind: q.kind, points: q.points })) : exam.questions;
    const willPublish = merged.published === true;
    if (willPublish) {
      const comp = this.completeness(merged, finalQuestions);
      if (comp.length) throw new UnprocessableEntityException({ code: 'EXAM_INVALID', errors: comp });
      if (exam.archivedAt) throw new ConflictException({ code: 'EXAM_ARCHIVED', message: 'Restore the exam from the archive before publishing it.' });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.finalExam.update({
        where: { id },
        data: {
          title: trim(merged.title, 120), titleKn: merged.titleKn ? trim(merged.titleKn, 160) : null, description: trim(merged.description ?? '', 600),
          durationMin: int(merged.durationMin)!, passPercent: int(merged.passPercent)!, maxAttempts: int(merged.maxAttempts)!,
          requiresTopicsOf: merged.requiresTopicsOf ?? null, requiresCertsOf: merged.requiresCertsOf ?? null, published: willPublish,
        },
      });
      if (qv) {
        await tx.finalExamQuestion.deleteMany({ where: { examId: id } });
        if (qv.clean.length) await tx.finalExamQuestion.createMany({ data: this.questionRows(exam.slug, qv.clean).map((r) => ({ ...r, examId: id })) });
      }
    });
    await this.audit(actor, 'exam.updated', exam.slug, { questions: qv ? qv.clean.length : undefined, published: willPublish }, ip);
    return this.detail(id);
  }

  async publish(id: string, actor: Actor, ip?: string) {
    const exam = await this.prisma.finalExam.findUnique({ where: { id }, include: { questions: { select: { kind: true, points: true } } } });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    if (exam.archivedAt) throw new ConflictException({ code: 'EXAM_ARCHIVED', message: 'Restore the exam from the archive before publishing it.' });
    const comp = this.completeness(exam, exam.questions);
    if (comp.length) throw new UnprocessableEntityException({ code: 'EXAM_INVALID', errors: comp });
    await this.prisma.finalExam.update({ where: { id }, data: { published: true } });
    await this.audit(actor, 'exam.published', exam.slug, {}, ip);
    return this.detail(id);
  }

  async unpublish(id: string, actor: Actor, ip?: string) {
    const exam = await this.prisma.finalExam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    await this.prisma.finalExam.update({ where: { id }, data: { published: false } });
    await this.audit(actor, 'exam.unpublished', exam.slug, {}, ip);
    return this.detail(id);
  }

  async archive(id: string, actor: Actor, ip?: string) {
    const exam = await this.prisma.finalExam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    await this.prisma.finalExam.update({ where: { id }, data: { archivedAt: new Date(), published: false } });
    await this.audit(actor, 'exam.archived', exam.slug, {}, ip);
    return this.detail(id);
  }

  async restore(id: string, actor: Actor, ip?: string) {
    const exam = await this.prisma.finalExam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException({ code: 'EXAM_NOT_FOUND', message: 'Exam not found' });
    await this.prisma.finalExam.update({ where: { id }, data: { archivedAt: null } });
    await this.audit(actor, 'exam.restored', exam.slug, {}, ip);
    return this.detail(id);
  }
}
