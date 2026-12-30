import { BadRequestException, ConflictException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PortalAuthService } from './portal.service';
import type { PortalAdmin } from './portal.guard';
import { problemCompleteness, topicCompleteness, VISUAL_KINDS, STARTER_LANGS } from './completeness';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,60}$/;
const str = (v: any, max = 20000): string => (typeof v === 'string' ? v.slice(0, max) : '');
const incomplete = (missing: string[]) => new UnprocessableEntityException({ code: 'CONTENT_INCOMPLETE', message: 'Cannot publish: ' + missing.join(', '), missing });

/**
 * Admin portal content management: language tracks (modules + topics), lesson content and the
 * Problem Solving Arena bank (public + hidden tests, hints, five-language starters, visualizers).
 * Every publish action is gated by the shared completeness rules in completeness.ts.
 */
@Injectable()
export class PortalCatalogService {
  constructor(private readonly prisma: PrismaService, private readonly auth: PortalAuthService) {}

  // ================================================================== courses
  async listCourses() {
    const languages = await this.prisma.language.findMany({ orderBy: { order: 'asc' } });
    const [modules, topics, completions] = await Promise.all([
      this.prisma.trackModule.findMany({ orderBy: { order: 'asc' } }),
      this.prisma.trackTopic.findMany({ orderBy: { order: 'asc' }, select: { id: true, slug: true, order: true, title: true, titleKn: true, summary: true, published: true, minutes: true, xpReward: true, moduleId: true, languageId: true, content: true } }),
      this.prisma.topicCompletion.findMany({ select: { languageId: true, topicId: true } }),
    ]);
    const doneByLang = new Map<string, Set<string>>();
    for (const c of completions as { languageId: string; topicId: string }[]) { if (!doneByLang.has(c.languageId)) doneByLang.set(c.languageId, new Set()); doneByLang.get(c.languageId)!.add(c.topicId); }

    return languages.map((lang) => {
      const langModules = modules.filter((m) => m.languageId === lang.id);
      const langTopics = topics.filter((t) => t.languageId === lang.id);
      const topicView = langTopics.map((t) => {
        const c = topicCompleteness(t);
        return { id: t.id, slug: t.slug, order: t.order, title: t.title, titleKn: t.titleKn, summary: t.summary, published: t.published, minutes: t.minutes, xpReward: t.xpReward, moduleId: t.moduleId, status: c.status, missing: c.missing, flags: c.flags, optional: c.optional };
      });
      const modulesOut = langModules.map((m) => {
        const list = topicView.filter((t) => t.moduleId === m.id);
        const published = list.filter((t) => t.published).length;
        const authored = list.filter((t) => t.status === 'PUBLISHED' || t.status === 'COMPLETE').length;
        const moduleState = list.length === 0 ? 'EMPTY' : published === 0 ? 'UNPUBLISHED' : published === list.length ? 'PUBLISHED' : 'PARTIAL';
        return { id: m.id, order: m.order, title: m.title, titleKn: m.titleKn, description: m.description, icon: m.icon, state: moduleState, topicCount: list.length, publishedCount: published, authoredCount: authored, topics: list };
      });
      const publishedLessons = langTopics.filter((t) => t.published).length;
      const authoredLessons = topicView.filter((t) => t.status === 'PUBLISHED' || t.status === 'COMPLETE').length;
      return {
        id: lang.id, key: lang.key, name: lang.name, color: lang.color,
        moduleCount: langModules.length, topicCount: langTopics.length, publishedLessons, authoredLessons,
        comingSoon: langTopics.length - authoredLessons,
        completions: doneByLang.get(lang.id)?.size ?? 0,
        completionRate: publishedLessons ? Math.min(100, Math.round(((doneByLang.get(lang.id)?.size ?? 0) / publishedLessons) * 100)) : 0,
        modules: modulesOut,
      };
    });
  }

  async createModule(dto: any, actor: PortalAdmin, ip: string) {
    const language = await this.prisma.language.findUnique({ where: { id: str(dto.languageId, 80) } });
    if (!language) throw new BadRequestException({ code: 'UNKNOWN_LANGUAGE', message: 'Choose a valid language track.' });
    const title = str(dto.title, 120).trim();
    if (!title) throw new BadRequestException({ code: 'TITLE_REQUIRED', message: 'Module title is required.' });
    const last = await this.prisma.trackModule.findFirst({ where: { languageId: language.id }, orderBy: { order: 'desc' } });
    const order = last ? last.order + 1 : 1;
    const module = await this.prisma.trackModule.create({
      data: { id: `module--${language.key}--${order}`, languageId: language.id, order, title, titleKn: str(dto.titleKn, 120).trim() || title, description: str(dto.description, 500), icon: str(dto.icon, 40) || 'book' },
    });
    await this.auth.audit(actor.id, 'module.created', module.id, { title, language: language.key }, ip, actor.name);
    return module;
  }

  async updateModule(id: string, dto: any, actor: PortalAdmin, ip: string) {
    const module = await this.prisma.trackModule.findUnique({ where: { id } });
    if (!module) throw new NotFoundException({ code: 'MODULE_NOT_FOUND', message: 'Module not found.' });
    const data: any = {};
    if (dto.title !== undefined) { const t = str(dto.title, 120).trim(); if (!t) throw new BadRequestException({ code: 'TITLE_REQUIRED', message: 'Module title is required.' }); data.title = t; }
    if (dto.titleKn !== undefined) data.titleKn = str(dto.titleKn, 120).trim() || module.titleKn;
    if (dto.description !== undefined) data.description = str(dto.description, 500);
    if (dto.icon !== undefined) data.icon = str(dto.icon, 40) || module.icon;
    const updated = await this.prisma.trackModule.update({ where: { id }, data });
    await this.auth.audit(actor.id, 'module.updated', id, { fields: Object.keys(data) }, ip, actor.name);
    return updated;
  }

  /** Publishing a module publishes every authored topic inside it; unpublishing hides all of its topics. */
  async setModulePublished(id: string, published: boolean, actor: PortalAdmin, ip: string) {
    const module = await this.prisma.trackModule.findUnique({ where: { id }, include: { topics: true } });
    if (!module) throw new NotFoundException({ code: 'MODULE_NOT_FOUND', message: 'Module not found.' });
    let targets = module.topics;
    if (published) {
      targets = module.topics.filter((t) => topicCompleteness(t).authored);
      if (!targets.length) throw new UnprocessableEntityException({ code: 'CONTENT_INCOMPLETE', message: 'This module has no validated topics to publish yet.', missing: ['No validated topics'] });
    }
    await this.prisma.trackTopic.updateMany({ where: { id: { in: targets.map((t) => t.id) } }, data: { published } });
    await this.auth.audit(actor.id, published ? 'module.published' : 'module.unpublished', id, { title: module.title, topics: targets.length }, ip, actor.name);
    return { ok: true, affected: targets.length };
  }

  // ================================================================== topics (lessons)
  async listTopics(query: { language?: string; moduleId?: string; q?: string; status?: string }) {
    const where: any = {};
    if (query.moduleId) where.moduleId = query.moduleId;
    if (query.language) where.languageId = query.language;
    if (query.q) where.OR = [{ title: { contains: query.q, mode: 'insensitive' } }, { slug: { contains: query.q, mode: 'insensitive' } }];
    const topics = await this.prisma.trackTopic.findMany({
      where, orderBy: { order: 'asc' },
      select: { id: true, slug: true, order: true, title: true, titleKn: true, summary: true, published: true, minutes: true, xpReward: true, moduleId: true, languageId: true, content: true, _count: { select: { problems: true } } },
    });
    const modules = await this.prisma.trackModule.findMany({ select: { id: true, title: true, order: true, languageId: true } });
    const modMap = new Map(modules.map((m) => [m.id, m]));
    const rows = topics.map((t) => {
      const c = topicCompleteness(t);
      return { id: t.id, slug: t.slug, order: t.order, title: t.title, titleKn: t.titleKn, summary: t.summary, published: t.published, minutes: t.minutes, xpReward: t.xpReward, moduleId: t.moduleId, moduleTitle: modMap.get(t.moduleId)?.title ?? '', languageId: t.languageId, problems: t._count.problems, status: c.status, missing: c.missing, flags: c.flags, optional: c.optional };
    });
    return { topics: query.status ? rows.filter((r) => r.status === query.status) : rows, total: rows.length };
  }

  async getTopic(id: string) {
    const topic = await this.prisma.trackTopic.findUnique({ where: { id }, include: { problems: { orderBy: { order: 'asc' }, select: { id: true, slug: true, title: true, kind: true, difficulty: true, published: true } } } });
    if (!topic) throw new NotFoundException({ code: 'TOPIC_NOT_FOUND', message: 'Topic not found.' });
    const language = await this.prisma.language.findUnique({ where: { id: topic.languageId } });
    const module = await this.prisma.trackModule.findUnique({ where: { id: topic.moduleId } });
    const c = topicCompleteness(topic);
    return { ...topic, language: language ? { id: language.id, key: language.key, name: language.name } : null, module: module ? { id: module.id, title: module.title, order: module.order } : null, completeness: c };
  }

  private sanitizeContent(raw: any, existing: any, languageKey: string) {
    if (raw === undefined) return existing;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new BadRequestException({ code: 'INVALID_CONTENT', message: 'Lesson content must be a JSON object.' });
    const content = JSON.parse(JSON.stringify(raw));
    delete content.planned;
    content.version = 2;
    content.language = languageKey;
    if (JSON.stringify(content).length > 400_000) throw new BadRequestException({ code: 'CONTENT_TOO_LARGE', message: 'Lesson content is too large.' });
    return content;
  }

  async createTopic(dto: any, actor: PortalAdmin, ip: string) {
    const module = await this.prisma.trackModule.findUnique({ where: { id: str(dto.moduleId, 80) }, include: { language: true } });
    if (!module) throw new BadRequestException({ code: 'UNKNOWN_MODULE', message: 'Choose a valid module.' });
    const slug = str(dto.slug, 80).trim().toLowerCase();
    if (!SLUG_RE.test(slug)) throw new BadRequestException({ code: 'INVALID_SLUG', message: 'Slug must be 3-60 characters: lowercase letters, digits and dashes.' });
    const exists = await this.prisma.trackTopic.findFirst({ where: { languageId: module.languageId, slug } });
    if (exists) throw new ConflictException({ code: 'SLUG_TAKEN', message: 'A topic with this slug already exists in this language.' });
    const title = str(dto.title, 160).trim();
    if (!title) throw new BadRequestException({ code: 'TITLE_REQUIRED', message: 'Topic title is required.' });
    const last = await this.prisma.trackTopic.findFirst({ where: { languageId: module.languageId }, orderBy: { order: 'desc' } });
    const order = last ? last.order + 1 : 1;
    const content = this.sanitizeContent(dto.content ?? {}, {}, module.language.key);
    const topic = await this.prisma.trackTopic.create({
      data: {
        id: `topic--${module.language.key}--${slug}`, languageId: module.languageId, moduleId: module.id, slug, order,
        title, titleKn: str(dto.titleKn, 160).trim() || title, summary: str(dto.summary, 600), summaryKn: str(dto.summaryKn, 600),
        minutes: Math.max(0, Math.min(600, Number(dto.minutes) || 15)), xpReward: Math.max(0, Math.min(1000, Number(dto.xpReward) || 100)), evolutionPoints: 10,
        content, published: false,
      },
    });
    await this.auth.audit(actor.id, 'topic.created', topic.id, { title, language: module.language.key }, ip, actor.name);
    return topic;
  }

  async updateTopic(id: string, dto: any, actor: PortalAdmin, ip: string) {
    const topic = await this.prisma.trackTopic.findUnique({ where: { id }, include: { language: true } });
    if (!topic) throw new NotFoundException({ code: 'TOPIC_NOT_FOUND', message: 'Topic not found.' });
    const data: any = {};
    if (dto.title !== undefined) { const t = str(dto.title, 160).trim(); if (!t) throw new BadRequestException({ code: 'TITLE_REQUIRED', message: 'Topic title is required.' }); data.title = t; }
    if (dto.titleKn !== undefined) data.titleKn = str(dto.titleKn, 160).trim() || topic.titleKn;
    if (dto.summary !== undefined) data.summary = str(dto.summary, 600);
    if (dto.summaryKn !== undefined) data.summaryKn = str(dto.summaryKn, 600);
    if (dto.minutes !== undefined) data.minutes = Math.max(0, Math.min(600, Number(dto.minutes) || 0));
    if (dto.xpReward !== undefined) data.xpReward = Math.max(0, Math.min(1000, Number(dto.xpReward) || 0));
    if (dto.moduleId !== undefined && dto.moduleId !== topic.moduleId) {
      const mod = await this.prisma.trackModule.findFirst({ where: { id: str(dto.moduleId, 80), languageId: topic.languageId } });
      if (!mod) throw new BadRequestException({ code: 'UNKNOWN_MODULE', message: 'Module does not belong to this language.' });
      data.moduleId = mod.id;
    }
    if (dto.content !== undefined) data.content = this.sanitizeContent(dto.content, topic.content, topic.language.key);
    if (dto.published === true) {
      const merged = { ...topic, ...data, content: data.content ?? topic.content, published: true };
      const c = topicCompleteness(merged);
      if (!c.authored) throw incomplete(c.missing.length ? c.missing : ['Content is not validated yet']);
      data.published = true;
    } else if (dto.published === false) {
      data.published = false;
    }
    const updated = await this.prisma.trackTopic.update({ where: { id }, data });
    await this.auth.audit(actor.id, data.published === true ? 'topic.published' : data.published === false ? 'topic.unpublished' : 'topic.updated', id, { title: updated.title, fields: Object.keys(data) }, ip, actor.name);
    return { ...updated, completeness: topicCompleteness(updated) };
  }

  async setTopicPublished(id: string, published: boolean, actor: PortalAdmin, ip: string) {
    const topic = await this.prisma.trackTopic.findUnique({ where: { id } });
    if (!topic) throw new NotFoundException({ code: 'TOPIC_NOT_FOUND', message: 'Topic not found.' });
    if (published) {
      const c = topicCompleteness({ content: topic.content, published: true });
      if (!c.authored) throw incomplete(c.missing.length ? c.missing : ['Content is not validated yet']);
    }
    const updated = await this.prisma.trackTopic.update({ where: { id }, data: { published } });
    await this.auth.audit(actor.id, published ? 'topic.published' : 'topic.unpublished', id, { title: topic.title }, ip, actor.name);
    return { ok: true, published: updated.published, completeness: topicCompleteness(updated) };
  }

  /** Exactly what a student receives (answer keys stripped) — used by the admin preview. */
  async previewTopic(id: string) {
    const topic = await this.prisma.trackTopic.findUnique({ where: { id }, include: { problems: { where: { published: true }, orderBy: { order: 'asc' } } } });
    if (!topic) throw new NotFoundException({ code: 'TOPIC_NOT_FOUND', message: 'Topic not found.' });
    const c: any = topic.content ? JSON.parse(JSON.stringify(topic.content)) : {};
    if (c.teacher?.check) { delete c.teacher.check.answer; delete c.teacher.check.explain; }
    if (Array.isArray(c.mastery?.questions)) c.mastery.questions = c.mastery.questions.map((q: any) => ({ kind: q.kind, prompt: q.prompt, options: q.options }));
    return {
      id: topic.id, slug: topic.slug, title: topic.title, titleKn: topic.titleKn, summary: topic.summary, summaryKn: topic.summaryKn,
      minutes: topic.minutes, xpReward: topic.xpReward, published: topic.published, content: c,
      problems: topic.problems.map((p) => ({ slug: p.slug, title: p.title, kind: p.kind, difficulty: p.difficulty })),
      previewNote: 'This is the sanitized payload students receive: assessment answer keys are removed.',
    };
  }

  // ================================================================== arena problems
  private problemView(p: any) {
    const c = problemCompleteness(p);
    return {
      id: p.id, slug: p.slug, title: p.title, titleKn: p.titleKn, level: p.level, difficulty: p.difficulty, tags: p.tags,
      visualizer: p.visualizer, published: p.published, order: p.order, timeLimitMs: p.timeLimitMs, createdAt: p.createdAt,
      status: c.status, missing: c.missing, flags: c.flags, sampleCount: c.sampleCount, hiddenCount: c.hiddenCount,
    };
  }

  async listProblems(query: { q?: string; level?: string; published?: string; page?: number }) {
    const where: any = {};
    if (query.q) where.OR = [{ title: { contains: query.q, mode: 'insensitive' } }, { slug: { contains: query.q, mode: 'insensitive' } }];
    if (query.level) where.level = Number(query.level);
    if (query.published === 'true') where.published = true;
    if (query.published === 'false') where.published = false;
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = 20;
    const [rows, total] = await Promise.all([
      this.prisma.arenaProblem.findMany({ where, orderBy: [{ level: 'asc' }, { order: 'asc' }], skip: (page - 1) * pageSize, take: pageSize, include: { tests: { select: { isSample: true } } } }),
      this.prisma.arenaProblem.count({ where }),
    ]);
    return { problems: rows.map((p) => this.problemView(p)), total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
  }

  async getProblem(id: string) {
    const p = await this.prisma.arenaProblem.findUnique({ where: { id }, include: { tests: { orderBy: { order: 'asc' } } } });
    if (!p) throw new NotFoundException({ code: 'PROBLEM_NOT_FOUND', message: 'Problem not found.' });
    return { ...p, completeness: problemCompleteness(p), visualizers: VISUAL_KINDS, starterLangs: STARTER_LANGS };
  }

  private normalizeTests(raw: any, slug: string) {
    if (!Array.isArray(raw)) throw new BadRequestException({ code: 'INVALID_TESTS', message: 'tests must be an array.' });
    const tests = raw.map((t: any, i: number) => ({ input: String(t?.input ?? ''), expectedOutput: String(t?.expectedOutput ?? t?.output ?? ''), isSample: !!t?.isSample, order: i }));
    if (tests.length > 120) throw new BadRequestException({ code: 'TOO_MANY_TESTS', message: 'A problem can hold at most 120 test cases.' });
    return tests.map((t: any, i: number) => ({ ...t, id: `arenatc--${slug}--${t.isSample ? 's' : 'h'}${i}` }));
  }

  private normalizeProblemPayload(dto: any, partial: boolean) {
    const out: any = {};
    if (dto.title !== undefined) out.title = str(dto.title, 140).trim();
    if (dto.titleKn !== undefined) out.titleKn = str(dto.titleKn, 140).trim();
    if (dto.level !== undefined) { const lv = Number(dto.level); if (![1, 2, 3, 4, 5].includes(lv)) throw new BadRequestException({ code: 'INVALID_LEVEL', message: 'Level must be 1-5.' }); out.level = lv; }
    if (dto.difficulty !== undefined) { if (!['BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'].includes(dto.difficulty)) throw new BadRequestException({ code: 'INVALID_DIFFICULTY', message: 'Invalid difficulty.' }); out.difficulty = dto.difficulty; }
    if (dto.tags !== undefined) out.tags = Array.isArray(dto.tags) ? dto.tags.map((t: any) => str(t, 40).trim()).filter(Boolean).slice(0, 12) : [];
    if (dto.statement !== undefined) out.statement = str(dto.statement, 8000);
    if (dto.constraints !== undefined) out.constraints = str(dto.constraints, 2000);
    if (dto.examples !== undefined) out.examples = Array.isArray(dto.examples) ? dto.examples.slice(0, 10).map((e: any) => ({ input: String(e?.input ?? ''), output: String(e?.output ?? ''), ...(e?.explanation ? { explanation: str(e.explanation, 600) } : {}) })) : [];
    if (dto.hints !== undefined) out.hints = Array.isArray(dto.hints) ? dto.hints.map((h: any) => str(h, 600)).filter((h: string) => h.trim()).slice(0, 8) : [];
    if (dto.starterCode !== undefined) { const s = dto.starterCode && typeof dto.starterCode === 'object' ? dto.starterCode : {}; out.starterCode = Object.fromEntries(STARTER_LANGS.map((l) => [l, str(s[l], 6000)])); }
    if (dto.visualizer !== undefined) { const v = str(dto.visualizer, 30) || 'none'; if (!VISUAL_KINDS.includes(v)) throw new BadRequestException({ code: 'INVALID_VISUALIZER', message: 'Unknown visualizer type.' }); out.visualizer = v; }
    if (dto.complexity !== undefined) out.complexity = str(dto.complexity, 300);
    if (dto.explanation !== undefined) out.explanation = str(dto.explanation, 2000);
    if (dto.timeLimitMs !== undefined) out.timeLimitMs = Math.max(500, Math.min(10000, Number(dto.timeLimitMs) || 3000));
    if (dto.order !== undefined) out.order = Math.max(0, Number(dto.order) || 0);
    if (dto.source !== undefined) out.source = str(dto.source, 120) || 'DSA Monster original';
    if (!partial && !out.title) throw new BadRequestException({ code: 'TITLE_REQUIRED', message: 'Problem title is required.' });
    return out;
  }

  async createProblem(dto: any, actor: PortalAdmin, ip: string) {
    const slug = str(dto.slug, 80).trim().toLowerCase();
    if (!/^arena-[a-z0-9-]{3,70}$/.test(slug)) throw new BadRequestException({ code: 'INVALID_SLUG', message: 'Slug must start with "arena-" and use lowercase letters, digits and dashes.' });
    if (await this.prisma.arenaProblem.findUnique({ where: { slug } })) throw new ConflictException({ code: 'SLUG_TAKEN', message: 'A problem with this slug already exists.' });
    const data = this.normalizeProblemPayload(dto, false);
    const last = await this.prisma.arenaProblem.findFirst({ orderBy: { order: 'desc' } });
    const tests = this.normalizeTests(dto.tests ?? [], slug);
    const problem = await this.prisma.arenaProblem.create({
      data: {
        id: `arena--${slug}`, slug, title: data.title, titleKn: data.titleKn ?? '', level: data.level ?? 1, difficulty: data.difficulty ?? 'EASY',
        tags: data.tags ?? [], statement: data.statement ?? '', constraints: data.constraints ?? '', examples: data.examples ?? [], hints: data.hints ?? [],
        starterCode: data.starterCode ?? {}, order: data.order ?? (last ? last.order + 1 : 1), timeLimitMs: data.timeLimitMs ?? 3000,
        complexity: data.complexity ?? null, explanation: data.explanation ?? null, visualizer: data.visualizer ?? 'none', source: data.source ?? 'DSA Monster original', published: false,
        tests: { create: tests },
      },
      include: { tests: true },
    });
    await this.auth.audit(actor.id, 'problem.created', problem.id, { slug, title: problem.title }, ip, actor.name);
    return { ...problem, completeness: problemCompleteness(problem) };
  }

  async updateProblem(id: string, dto: any, actor: PortalAdmin, ip: string) {
    const existing = await this.prisma.arenaProblem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException({ code: 'PROBLEM_NOT_FOUND', message: 'Problem not found.' });
    const data = this.normalizeProblemPayload(dto, true);
    if (dto.tests !== undefined) {
      const tests = this.normalizeTests(dto.tests, existing.slug);
      await this.prisma.$transaction([
        this.prisma.arenaTestCase.deleteMany({ where: { problemId: id } }),
        ...(tests.length ? [this.prisma.arenaTestCase.createMany({ data: tests.map((t: any) => ({ id: t.id, problemId: id, input: t.input, expectedOutput: t.expectedOutput, isSample: t.isSample, order: t.order })) })] : []),
      ]);
    }
    const updated = await this.prisma.arenaProblem.update({ where: { id }, data, include: { tests: { select: { isSample: true } } } });
    await this.auth.audit(actor.id, 'problem.updated', id, { slug: existing.slug, fields: Object.keys(data), testsReplaced: dto.tests !== undefined }, ip, actor.name);
    return { ...updated, completeness: problemCompleteness(updated) };
  }

  async setProblemPublished(id: string, published: boolean, actor: PortalAdmin, ip: string) {
    const existing = await this.prisma.arenaProblem.findUnique({ where: { id }, include: { tests: { select: { isSample: true } } } });
    if (!existing) throw new NotFoundException({ code: 'PROBLEM_NOT_FOUND', message: 'Problem not found.' });
    if (published) {
      const c = problemCompleteness({ ...existing, published: true });
      if (c.missing.length) throw incomplete(c.missing);
    }
    const updated = await this.prisma.arenaProblem.update({ where: { id }, data: { published }, include: { tests: { select: { isSample: true } } } });
    await this.auth.audit(actor.id, published ? 'problem.published' : 'problem.unpublished', id, { slug: existing.slug }, ip, actor.name);
    return { ok: true, published: updated.published, completeness: problemCompleteness(updated) };
  }

  /** The student-facing problem payload. Hidden test inputs and expected outputs are never included. */
  async previewProblem(id: string) {
    const p = await this.prisma.arenaProblem.findUnique({ where: { id }, include: { tests: { orderBy: { order: 'asc' } } } });
    if (!p) throw new NotFoundException({ code: 'PROBLEM_NOT_FOUND', message: 'Problem not found.' });
    const sampleTests = p.tests.filter((t) => t.isSample).map((t) => ({ input: t.input, output: t.expectedOutput }));
    return {
      id: p.id, slug: p.slug, title: p.title, titleKn: p.titleKn, level: p.level, difficulty: p.difficulty, tags: p.tags,
      statement: p.statement, constraints: p.constraints, examples: p.examples, hints: p.hints, starterCode: p.starterCode,
      timeLimitMs: p.timeLimitMs, complexity: p.complexity, explanation: p.explanation, visualizer: p.visualizer,
      sampleTests, testsCount: p.tests.length, published: p.published,
      previewNote: 'Student payload: only sample tests are included. Hidden tests stay on the server.',
    };
  }
}
