import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser, Roles } from '../common/decorators';
import { MasteryService } from './mastery.service';
import { MasteryExamService } from './mastery-exam.service';
import { MasteryAiService } from './mastery-ai.service';
import { MasteryAdminService } from './mastery-admin.service';
import {
  AdminCreateModuleDto,
  AdminCreateProblemDto,
  AdminCreateTopicDto,
  AdminUpdateExamDto,
  AdminUpdateLevelDto,
  AdminUpdateModuleDto,
  AdminUpdateProblemDto,
  AdminUpdateTopicDto,
  AiHelpDto,
  AnswerDto,
  ExamEventDto,
  ExamSubmitDto,
  LessonRunDto,
  MasteryAttemptDto,
  PracticeDto,
  ProblemSubmitDto,
  ReadingCheckDto,
} from './mastery.dto';

@Controller('mastery')
export class MasteryController {
  constructor(
    private readonly mastery: MasteryService,
    private readonly exam: MasteryExamService,
    private readonly ai: MasteryAiService,
    private readonly admin: MasteryAdminService,
  ) {}

  // ------------------------------------------------------------------ overview

  @Get()
  overview(@CurrentUser() user: AuthUser) {
    return this.mastery.overview(user.id);
  }

  @Get('progress')
  progress(@CurrentUser() user: AuthUser) {
    return this.mastery.progress(user.id);
  }

  // ------------------------------------------------------------------ topic + stages (strictly gated on the server)

  @Get('topics/:slug')
  topic(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.mastery.topicView(user.id, slug);
  }

  @Get('topics/:slug/stage/:stage')
  stage(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Param('stage') stage: string, @Query('lang') lang?: string) {
    return this.mastery.getStage(user.id, slug, stage, lang);
  }

  @Post('topics/:slug/read/check')
  readCheck(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: ReadingCheckDto) {
    return this.mastery.submitReading(user.id, slug, dto);
  }

  @Post('topics/:slug/visual/check')
  visualCheck(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: AnswerDto) {
    return this.mastery.submitVisual(user.id, slug, dto);
  }

  @Post('topics/:slug/code/run')
  runCode(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: LessonRunDto) {
    return this.mastery.runLessonCode(user.id, slug, dto);
  }

  @Post('topics/:slug/teacher/check')
  teacherCheck(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: AnswerDto) {
    return this.mastery.submitTeacher(user.id, slug, dto);
  }

  @Post('topics/:slug/problems/:problemSlug/run')
  runProblem(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Param('problemSlug') problemSlug: string, @Body() dto: ProblemSubmitDto) {
    return this.mastery.runProblem(user.id, slug, problemSlug, dto);
  }

  @Post('topics/:slug/problems/:problemSlug/submit')
  submitProblem(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Param('problemSlug') problemSlug: string, @Body() dto: ProblemSubmitDto) {
    return this.mastery.submitProblem(user.id, slug, problemSlug, dto);
  }

  @Post('topics/:slug/mastery/attempt')
  masteryAttempt(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: MasteryAttemptDto) {
    return this.mastery.attemptMastery(user.id, slug, dto);
  }

  @Post('topics/:slug/remediate')
  remediate(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.mastery.acknowledgeRemediation(user.id, slug);
  }

  @Post('topics/:slug/complete')
  complete(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.mastery.completeTopic(user.id, slug);
  }

  // ------------------------------------------------------------------ level final exam

  @Get('levels/:key/exam')
  examInfo(@CurrentUser() user: AuthUser, @Param('key') key: string) {
    return this.exam.info(user.id, key);
  }

  @Post('levels/:key/exam/start')
  examStart(@CurrentUser() user: AuthUser, @Param('key') key: string) {
    return this.exam.start(user.id, key);
  }

  @Get('exam/history')
  examHistory(@CurrentUser() user: AuthUser, @Query('level') level?: string) {
    return this.exam.history(user.id, level);
  }

  @Get('exam/attempts/:id')
  examResume(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.exam.resume(user.id, id);
  }

  @Post('exam/attempts/:id/event')
  examEvent(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: ExamEventDto) {
    return this.exam.event(user.id, id, dto);
  }

  @Post('exam/attempts/:id/submit')
  examSubmit(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: ExamSubmitDto) {
    return this.exam.submit(user.id, id, dto);
  }

  @Get('exam/attempts/:id/result')
  examResult(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.exam.result(user.id, id);
  }

  // ------------------------------------------------------------------ bilingual AI teacher

  @Post('ai/help')
  aiHelp(@CurrentUser() user: AuthUser, @Body() dto: AiHelpDto) {
    return this.ai.help(user.id, dto);
  }

  @Post('ai/practice')
  aiPractice(@CurrentUser() user: AuthUser, @Body() dto: PracticeDto) {
    return this.ai.generateQuestion(user.id, dto.topicSlug, dto.lang);
  }

  // ------------------------------------------------------------------ admin content management

  @Get('admin/overview')
  @Roles(Role.ADMIN)
  adminOverview() {
    return this.admin.overview();
  }

  @Get('admin/performance')
  @Roles(Role.ADMIN)
  adminPerformance() {
    return this.admin.performance();
  }

  @Get('admin/topics/:id')
  @Roles(Role.ADMIN)
  adminTopic(@Param('id') id: string) {
    return this.admin.getTopic(id);
  }

  @Patch('admin/topics/:id')
  @Roles(Role.ADMIN)
  adminUpdateTopic(@Param('id') id: string, @Body() dto: AdminUpdateTopicDto) {
    return this.admin.updateTopic(id, dto);
  }

  @Post('admin/topics')
  @Roles(Role.ADMIN)
  adminCreateTopic(@Body() dto: AdminCreateTopicDto) {
    return this.admin.createTopic(dto);
  }

  @Patch('admin/levels/:id')
  @Roles(Role.ADMIN)
  adminUpdateLevel(@Param('id') id: string, @Body() dto: AdminUpdateLevelDto) {
    return this.admin.updateLevel(id, dto);
  }

  @Post('admin/modules')
  @Roles(Role.ADMIN)
  adminCreateModule(@Body() dto: AdminCreateModuleDto) {
    return this.admin.createModule(dto);
  }

  @Patch('admin/modules/:id')
  @Roles(Role.ADMIN)
  adminUpdateModule(@Param('id') id: string, @Body() dto: AdminUpdateModuleDto) {
    return this.admin.updateModule(id, dto);
  }

  @Post('admin/topics/:id/problems')
  @Roles(Role.ADMIN)
  adminCreateProblem(@Param('id') topicId: string, @Body() dto: AdminCreateProblemDto) {
    return this.admin.createProblem(topicId, dto);
  }

  @Get('admin/problems/:id')
  @Roles(Role.ADMIN)
  adminProblem(@Param('id') id: string) {
    return this.admin.getProblem(id);
  }

  @Patch('admin/problems/:id')
  @Roles(Role.ADMIN)
  adminUpdateProblem(@Param('id') id: string, @Body() dto: AdminUpdateProblemDto) {
    return this.admin.updateProblem(id, dto);
  }

  @Delete('admin/problems/:id')
  @Roles(Role.ADMIN)
  adminDeleteProblem(@Param('id') id: string) {
    return this.admin.deleteProblem(id);
  }

  @Get('admin/levels/:levelId/exam')
  @Roles(Role.ADMIN)
  adminGetExam(@Param('levelId') levelId: string) {
    return this.admin.getExam(levelId);
  }

  @Patch('admin/levels/:levelId/exam')
  @Roles(Role.ADMIN)
  adminUpdateExam(@Param('levelId') levelId: string, @Body() dto: AdminUpdateExamDto) {
    return this.admin.updateExam(levelId, dto);
  }
}
