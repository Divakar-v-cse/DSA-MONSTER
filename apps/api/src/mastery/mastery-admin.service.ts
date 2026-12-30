import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import {
  AdminCreateModuleDto,
  AdminCreateProblemDto,
  AdminCreateTopicDto,
  AdminUpdateExamDto,
  AdminUpdateLevelDto,
  AdminUpdateModuleDto,
  AdminUpdateProblemDto,
  AdminUpdateTopicDto,
} from './mastery.dto';

const CONTENT_PARTS = ['reading', 'visual', 'code', 'teacher', 'mastery'];

type TestInput = { input?: string; expectedOutput?: string; output?: string; expected?: string; isSample?: boolean; sample?: boolean };

@Injectable()
export class MasteryAdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ------------------------------------------------------------------ overview + performance

  async overview() {
    const levels = await this.prisma.masteryLevel.findMany({
      orderBy: { order: 'asc' },
      include: {
        modules: { orderBy: { order: 'asc' } },
        topics: {
          orderBy: { order: 'asc' },
          include: { _count: { select: { problems: true, completions: true } } },
        },
        exam: true,
        _count: { select: { completions: true } },
      },
    });
    const out = levels.map((lv) => ({
      id: lv.id, key: lv.key, order: lv.order, title: lv.title, titleKn: lv.titleKn, tagline: lv.tagline,
      description: lv.description, descriptionKn: lv.descriptionKn, color: lv.color, color2: lv.color2, icon: lv.icon,
      xpReward: lv.xpReward, evolutionStage: lv.evolutionStage, published: lv.published,
      completions: lv._count.completions,
      modules: lv.modules.map((m) => ({ id: m.id, levelId: m.levelId, order: m.order, title: m.title, titleKn: m.titleKn, description: m.description })),
      topics: lv.topics.map((t) => ({
        id: t.id, levelId: t.levelId, moduleId: t.moduleId, slug: t.slug, order: t.order, title: t.title, titleKn: t.titleKn,
        summary: t.summary, summaryKn: t.summaryKn, minutes: t.minutes, xpReward: t.xpReward, evolutionPoints: t.evolutionPoints,
        published: t.published, problems: t._count.problems, completions: t._count.completions,
        masteryPassPercent: (t.content as any)?.mastery?.passPercent ?? 80,
        masteryQuestions: (t.content as any)?.mastery?.questions?.length ?? 0,
        hasReading: !!(t.content as any)?.reading, hasVisual: !!(t.content as any)?.visual, hasTeacher: !!(t.content as any)?.teacher,
      })),
      exam: lv.exam
        ? {
            id: lv.exam.id, title: lv.exam.title, titleKn: lv.exam.titleKn, description: lv.exam.description,
            durationMinutes: lv.exam.durationMinutes, passPercent: lv.exam.passPercent, maxViolations: lv.exam.maxViolations,
            violationPolicy: lv.exam.violationPolicy, published: lv.exam.published,
            questionCount: Array.isArray(lv.exam.questions) ? (lv.exam.questions as any[]).length : 0,
          }
        : null,
    }));
    return { levels: out };
  }

  async getTopic(id: string) {
    const topic = await this.prisma.masteryTopic.findUnique({
      where: { id },
      include: {
        level: { select: { id: true, key: true, title: true } },
        module: { select: { id: true, order: true, title: true } },
        problems: { orderBy: [{ kind: 'asc' }, { order: 'asc' }], include: { testCases: { orderBy: { order: 'asc' } } } },
      },
    });
    if (!topic) throw new NotFoundException('Topic not found');
    return topic;
  }

  async performance() {
    const [comps, levelComps, attempts, users] = await Promise.all([
      this.prisma.masteryTopicCompletion.groupBy({ by: ['userId'], _count: { _all: true }, _avg: { masteryScore: true }, _max: { completedAt: true } }),
      this.prisma.masteryLevelCompletion.groupBy({ by: ['userId'], _count: { _all: true } }),
      this.prisma.masteryExamAttempt.findMany({
        where: { status: 'SUBMITTED' },
        select: { userId: true, passed: true, score: true, violations: true, levelId: true },
      }),
      this.prisma.user.findMany({ where: { role: 'STUDENT' }, select: { id: true, name: true, email: true, xp: true, level: true } }),
    ]);
    const compMap = new Map(comps.map((c) => [c.userId, c]));
    const levelMap = new Map(levelComps.map((c) => [c.userId, c._count._all]));
    const attemptMap = new Map<string, { total: number; passed: number; best: number; violations: number }>();
    for (const a of attempts) {
      const cur = attemptMap.get(a.userId) || { total: 0, passed: 0, best: 0, violations: 0 };
      cur.total += 1;
      if (a.passed) cur.passed += 1;
      cur.best = Math.max(cur.best, a.score ?? 0);
      cur.violations += a.violations;
      attemptMap.set(a.userId, cur);
    }
    const students = users
      .map((u) => {
        const c = compMap.get(u.id);
        const a = attemptMap.get(u.id);
        return {
          id: u.id, name: u.name, email: u.email, xp: u.xp, level: u.level,
          topicsCompleted: c?._count._all ?? 0,
          averageMastery: c?._avg.masteryScore ? Math.round(c._avg.masteryScore) : 0,
          lastCompletedAt: c?._max.completedAt ?? null,
          levelsPassed: levelMap.get(u.id) ?? 0,
          examAttempts: a?.total ?? 0,
          examsPassed: a?.passed ?? 0,
          bestExamScore: a?.best ?? 0,
          examViolations: a?.violations ?? 0,
        };
      })
      .sort((a, b) => b.topicsCompleted - a.topicsCompleted || b.averageMastery - a.averageMastery);
    return { students };
  }

  // ------------------------------------------------------------------ levels + modules

  async updateLevel(id: string, dto: AdminUpdateLevelDto) {
    const level = await this.prisma.masteryLevel.findUnique({ where: { id } });
    if (!level) throw new NotFoundException('Level not found');
    return this.prisma.masteryLevel.update({ where: { id }, data: { ...dto } });
  }

  async createModule(dto: AdminCreateModuleDto) {
    const level = await this.prisma.masteryLevel.findUnique({ where: { id: dto.levelId } });
    if (!level) throw new NotFoundException('Level not found');
    return this.prisma.masteryModule.create({
      data: { id: randomUUID(), levelId: dto.levelId, order: dto.order, title: dto.title, titleKn: dto.titleKn ?? '', description: dto.description ?? '' },
    });
  }

  async updateModule(id: string, dto: AdminUpdateModuleDto) {
    const mod = await this.prisma.masteryModule.findUnique({ where: { id } });
    if (!mod) throw new NotFoundException('Module not found');
    return this.prisma.masteryModule.update({ where: { id }, data: { ...dto } });
  }

  // ------------------------------------------------------------------ topics

  private assertContent(content: any): void {
    if (!content || typeof content !== 'object' || Array.isArray(content)) throw new BadRequestException('content must be an object');
    for (const key of Object.keys(content)) {
      if (!CONTENT_PARTS.includes(key)) continue;
      if (!content[key] || typeof content[key] !== 'object') throw new BadRequestException(`content.${key} must be an object`);
    }
    const reading = content.reading;
    if (reading) {
      for (const lang of ['en', 'kn']) {
        if (!reading[lang] || typeof reading[lang] !== 'object') throw new BadRequestException(`reading.${lang} is required`);
        for (const field of ['what', 'why', 'how', 'when', 'real', 'internal', 'example', 'analogy']) {
          if (typeof reading[lang][field] !== 'string' || !reading[lang][field].trim()) throw new BadRequestException(`reading.${lang}.${field} is required`);
        }
        if (!Array.isArray(reading[lang].rules) || !reading[lang].rules.length) throw new BadRequestException(`reading.${lang}.rules must contain at least one rule`);
        if (!Array.isArray(reading[lang].mistakes) || !reading[lang].mistakes.length) throw new BadRequestException(`reading.${lang}.mistakes must contain at least one mistake`);
      }
    }
    const visual = content.visual;
    if (visual) {
      if (!Array.isArray(visual.steps) || visual.steps.length < 2) throw new BadRequestException('visual.steps must contain at least two steps');
      if (!visual.check || typeof visual.check.answer !== 'number' || !Array.isArray(visual.check.options) || visual.check.options.length < 2) {
        throw new BadRequestException('visual.check needs options and a numeric answer index');
      }
      this.checkAnswerIndex(visual.check, 'visual.check');
    }
    const code = content.code;
    if (code) {
      for (const field of ['syntax', 'code', 'output']) {
        if (typeof code[field] !== 'string' || !code[field].trim()) throw new BadRequestException(`code.${field} is required`);
      }
      if (!Array.isArray(code.explain) || !code.explain.length) throw new BadRequestException('code.explain must explain the example line by line');
    }
    const teacher = content.teacher;
    if (teacher) {
      for (const field of ['code', 'expected']) {
        if (typeof teacher[field] !== 'string' || !teacher[field].trim()) throw new BadRequestException(`teacher.${field} is required`);
      }
      if (!Array.isArray(teacher.thinking) || teacher.thinking.length < 2) throw new BadRequestException('teacher.thinking must contain at least two thinking steps');
      if (!teacher.check || typeof teacher.check.answer !== 'number') throw new BadRequestException('teacher.check is required');
      this.checkAnswerIndex(teacher.check, 'teacher.check');
    }
    const mastery = content.mastery;
    if (mastery) {
      if (!Array.isArray(mastery.questions) || mastery.questions.length < 1) throw new BadRequestException('mastery.questions must contain at least one question');
      mastery.questions.forEach((q: any, i: number) => {
        if (!q || typeof q.answer !== 'number' || !Array.isArray(q.options) || q.options.length < 2) throw new BadRequestException(`mastery.questions[${i}] needs options and a numeric answer index`);
        if (q.answer < 0 || q.answer >= q.options.length) throw new BadRequestException(`mastery.questions[${i}].answer is outside the options range`);
        if (!q.prompt || typeof q.prompt.en !== 'string' || typeof q.prompt.kn !== 'string') throw new BadRequestException(`mastery.questions[${i}].prompt needs en and kn`);
      });
      const pass = Number(mastery.passPercent ?? 80);
      if (pass < 1 || pass > 100) throw new BadRequestException('mastery.passPercent must be between 1 and 100');
    }
  }

  private checkAnswerIndex(check: any, label: string): void {
    if (!Array.isArray(check.options) || check.answer < 0 || check.answer >= check.options.length) {
      throw new BadRequestException(`${label}.answer is outside the options range`);
    }
  }

  async createTopic(dto: AdminCreateTopicDto) {
    const [level, module, slugTaken, orderTaken] = await Promise.all([
      this.prisma.masteryLevel.findUnique({ where: { id: dto.levelId } }),
      this.prisma.masteryModule.findUnique({ where: { id: dto.moduleId } }),
      this.prisma.masteryTopic.findUnique({ where: { slug: dto.slug } }),
      this.prisma.masteryTopic.findUnique({ where: { levelId_order: { levelId: dto.levelId, order: dto.order } } }),
    ]);
    if (!level) throw new NotFoundException('Level not found');
    if (!module || module.levelId !== level.id) throw new BadRequestException('Module does not belong to this level');
    if (slugTaken) throw new BadRequestException('A topic with this slug already exists');
    if (orderTaken) throw new BadRequestException('Another topic already uses this order in the level');
    if (dto.content) this.assertContent(dto.content);
    return this.prisma.masteryTopic.create({
      data: {
        id: randomUUID(), levelId: dto.levelId, moduleId: dto.moduleId, slug: dto.slug, order: dto.order,
        title: dto.title, titleKn: dto.titleKn ?? '', summary: dto.summary ?? '', summaryKn: '', minutes: 15, xpReward: 100, evolutionPoints: 10,
        content: (dto.content ?? {}) as any,
      },
    });
  }

  async updateTopic(id: string, dto: AdminUpdateTopicDto) {
    const topic = await this.prisma.masteryTopic.findUnique({ where: { id } });
    if (!topic) throw new NotFoundException('Topic not found');
    const data: any = {};
    for (const key of ['title', 'titleKn', 'summary', 'summaryKn', 'minutes', 'xpReward', 'evolutionPoints', 'published'] as const) {
      if ((dto as any)[key] !== undefined) data[key] = (dto as any)[key];
    }
    if (dto.content !== undefined) {
      this.assertContent(dto.content);
      // Merge by part so editing one stage never wipes the other stages.
      data.content = { ...((topic.content as any) || {}), ...dto.content } as any;
    }
    return this.prisma.masteryTopic.update({ where: { id }, data });
  }

  // ------------------------------------------------------------------ problems + tests

  private mapTests(tests: unknown[]): { input: string; expectedOutput: string; isSample: boolean; order: number }[] {
    return (tests as TestInput[]).map((t, i) => {
      if (!t || typeof t !== 'object') throw new BadRequestException(`tests[${i}] must be an object`);
      const expected = t.expectedOutput ?? t.output ?? t.expected;
      if (typeof expected !== 'string') throw new BadRequestException(`tests[${i}] needs an expected output`);
      return { input: String(t.input ?? ''), expectedOutput: expected, isSample: !!(t.isSample ?? t.sample ?? false), order: i };
    });
  }

  async createProblem(topicId: string, dto: AdminCreateProblemDto) {
    const topic = await this.prisma.masteryTopic.findUnique({ where: { id: topicId } });
    if (!topic) throw new NotFoundException('Topic not found');
    const slugTaken = await this.prisma.masteryProblem.findUnique({ where: { slug: dto.slug } });
    if (slugTaken) throw new BadRequestException('A problem with this slug already exists');
    const tests = dto.tests ? this.mapTests(dto.tests) : [];
    if (!tests.length) throw new BadRequestException('Add at least one test case (one marked as sample is recommended)');
    const max = await this.prisma.masteryProblem.aggregate({ where: { topicId }, _max: { order: true } });
    const problem = await this.prisma.masteryProblem.create({
      data: {
        id: randomUUID(), topicId, slug: dto.slug, kind: dto.kind, order: dto.order ?? (max._max.order ?? 0) + 1,
        title: dto.title, titleKn: dto.titleKn ?? '', difficulty: (dto.difficulty ?? 'EASY') as any,
        statement: dto.statement, statementKn: dto.statementKn ?? '', inputFormat: dto.inputFormat ?? '', outputFormat: dto.outputFormat ?? '',
        constraints: dto.constraints ?? '', examples: (dto.examples ?? []) as any, hints: (dto.hints ?? []) as any,
        starterCode: dto.starterCode ?? '# Read input with input()\n', xpReward: 30,
      },
    });
    await this.prisma.masteryTestCase.createMany({
      data: tests.map((t, i) => ({ id: randomUUID(), problemId: problem.id, input: t.input, expectedOutput: t.expectedOutput, isSample: t.isSample, order: t.isSample ? i : 100 + i })),
    });
    return this.getProblem(problem.id);
  }

  async getProblem(id: string) {
    const problem = await this.prisma.masteryProblem.findUnique({ where: { id }, include: { testCases: { orderBy: { order: 'asc' } } } });
    if (!problem) throw new NotFoundException('Problem not found');
    return problem;
  }

  async updateProblem(id: string, dto: AdminUpdateProblemDto) {
    const problem = await this.prisma.masteryProblem.findUnique({ where: { id } });
    if (!problem) throw new NotFoundException('Problem not found');
    const data: any = {};
    for (const key of ['title', 'titleKn', 'difficulty', 'statement', 'statementKn', 'inputFormat', 'outputFormat', 'constraints', 'examples', 'hints', 'starterCode', 'xpReward', 'published'] as const) {
      if ((dto as any)[key] !== undefined) data[key] = (dto as any)[key];
    }
    if (dto.tests !== undefined) {
      const tests = this.mapTests(dto.tests);
      await this.prisma.masteryTestCase.deleteMany({ where: { problemId: id } });
      if (tests.length) {
        await this.prisma.masteryTestCase.createMany({
          data: tests.map((t, i) => ({ id: randomUUID(), problemId: id, input: t.input, expectedOutput: t.expectedOutput, isSample: t.isSample, order: t.isSample ? i : 100 + i })),
        });
      }
    }
    await this.prisma.masteryProblem.update({ where: { id }, data });
    return this.getProblem(id);
  }

  async deleteProblem(id: string) {
    const problem = await this.prisma.masteryProblem.findUnique({ where: { id } });
    if (!problem) throw new NotFoundException('Problem not found');
    await this.prisma.masteryProblem.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ------------------------------------------------------------------ exam

  async getExam(levelId: string) {
    const exam = await this.prisma.masteryExam.findUnique({ where: { levelId } });
    if (!exam) throw new NotFoundException('Exam not found for this level');
    return { exam };
  }

  async updateExam(levelId: string, dto: AdminUpdateExamDto) {
    const exam = await this.prisma.masteryExam.findUnique({ where: { levelId } });
    if (!exam) throw new NotFoundException('Exam not found for this level');
    const data: any = {};
    for (const key of ['title', 'titleKn', 'description', 'durationMinutes', 'passPercent', 'maxViolations', 'violationPolicy', 'published'] as const) {
      if ((dto as any)[key] !== undefined) data[key] = (dto as any)[key];
    }
    if (dto.questions !== undefined) {
      if (!Array.isArray(dto.questions) || dto.questions.length === 0) throw new BadRequestException('questions must be a non-empty array');
      dto.questions.forEach((q: any, i: number) => {
        if (!q || typeof q !== 'object' || !q.id || !q.kind) throw new BadRequestException(`questions[${i}] needs an id and kind`);
        if (q.kind !== 'CODE') {
          if (!Array.isArray(q.options) || q.options.length < 2 || typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) {
            throw new BadRequestException(`questions[${i}] needs options and an answer index inside the options range`);
          }
          if (Array.isArray(q.variants)) {
            q.variants.forEach((v: any, vi: number) => {
              if (typeof v.answer !== 'number' || !Array.isArray(v.options) || v.answer < 0 || v.answer >= v.options.length) {
                throw new BadRequestException(`questions[${i}].variants[${vi}] has an invalid answer index`);
              }
            });
          }
        } else if (!Array.isArray(q.tests) || q.tests.length === 0) {
          throw new BadRequestException(`questions[${i}] (CODE) needs at least one hidden test`);
        }
      });
      data.questions = dto.questions;
    }
    if (data.passPercent !== undefined && (data.passPercent < 1 || data.passPercent > 100)) throw new BadRequestException('passPercent must be between 1 and 100');
    if (data.durationMinutes !== undefined && data.durationMinutes < 1) throw new BadRequestException('durationMinutes must be at least 1');
    if (data.maxViolations !== undefined && data.maxViolations < 1) throw new BadRequestException('maxViolations must be at least 1');
    return this.prisma.masteryExam.update({ where: { levelId }, data });
  }
}
