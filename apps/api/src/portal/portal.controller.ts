import { Body, Controller, Get, HttpCode, Param, Patch, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { Public } from '../common/decorators';
import { AdminSessionGuard, assertOwner } from './portal.guard';
import { PortalAuthService } from './portal.service';
import { PortalCatalogService } from './portal-catalog.service';
import { PortalInsightsService } from './portal-insights.service';
import { CertificatesService } from '../exams/certificates.service';
import { ExamAdminService } from '../exams/exam-admin.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { RateLimitService } from '../ratelimit/ratelimit.service';
import { JobsService } from '../jobs/jobs.service';
import { smtpConfigFromEnv, verifySmtp } from '../mail/mailer';
import { ADMIN_COOKIE, ADMIN_CSRF_COOKIE, clientIp, cookieBase, sessionTtlMs } from './portal.util';
import {
  PortalAdminActiveDto, PortalChangePinDto, PortalCreateAdminDto, PortalLoginDto, PortalResetPinDto,
  PortalSettingsDto, PortalSetupDto, PortalSuspendDto,
} from './portal.dto';
import { VISUAL_KINDS, STARTER_LANGS } from './completeness';

/**
 * Separate Admin Portal API.
 *
 * The whole controller is @Public() for the STUDENT JWT guard on purpose: students can never reach it,
 * because every protected route is guarded by AdminSessionGuard (admin-only cookie + CSRF token).
 * Only setup status, setup, login and logout are unauthenticated, and each is rate limited.
 */
@Public()
@Controller('portal')
export class PortalController {
  constructor(
    private readonly auth: PortalAuthService,
    private readonly catalog: PortalCatalogService,
    private readonly insights: PortalInsightsService,
    private readonly certs: CertificatesService,
    private readonly examAdmin: ExamAdminService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly rateLimit: RateLimitService,
    private readonly jobs: JobsService,
  ) {}

  // ------------------------------------------------------------------ system health (G4)
  /** Component status for operators: database, Redis, shared rate limiter, job queue and SMTP (live check). */
  @Get('system/status')
  @UseGuards(AdminSessionGuard)
  async systemStatus(@Query('email') email?: string) {
    let database = 'down';
    try { await this.prisma.$queryRaw`SELECT 1`; database = 'up'; } catch { database = 'down'; }
    const smtp = smtpConfigFromEnv();
    const emailCheck = smtp && email !== '0' ? await verifySmtp(smtp) : smtp ? { ok: null, host: smtp.host, port: smtp.port, secure: smtp.secure, requireTls: smtp.requireTls } : null;
    return {
      database,
      redis: this.redis.status(),
      rateLimit: { store: this.rateLimit.store() },
      jobs: { store: this.jobs.store(), ...(await this.jobs.stats()) },
      email: smtp ? { configured: true, host: smtp.host, port: smtp.port, secure: smtp.secure, requireTls: smtp.requireTls, tlsVerify: smtp.rejectUnauthorized, verify: emailCheck } : { configured: false, verify: null },
      sandbox: undefined,
      uptimeSec: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      node: process.version,
      time: new Date().toISOString(),
    };
  }

  @Get('system/jobs')
  @UseGuards(AdminSessionGuard)
  async systemJobs() {
    return { ...(await this.jobs.stats()), deadLetters: await this.jobs.deadLetters(50) };
  }

  @Post('system/jobs/:id/replay')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  async replayJob(@Param('id') id: string, @Req() req: any) {
    // Replaying an operator-approved job gives the work a fresh attempt budget (e.g. certificate e-mail).
    const job = await this.jobs.get(id);
    if (job?.type === 'certificate.email' && job.payload?.certificateId) {
      await this.prisma.certificate.updateMany({ where: { id: job.payload.certificateId, emailStatus: { not: 'SENT' } }, data: { emailAttempts: 0, emailStatus: 'PENDING', emailLastError: null } }).catch(() => undefined);
    }
    const ok = await this.jobs.replayDead(id);
    if (!ok) return { ok: false, message: 'Job not found (it may have already been processed or expired).' };
    await this.prisma.adminAuditLog.create({ data: { adminId: req.admin.id, adminName: req.admin.name, action: 'system.job_replayed', target: id, detail: {}, ip: clientIp(req) } }).catch(() => undefined);
    return { ok: true };
  }

  // ------------------------------------------------------------------ public auth endpoints
  @Get('setup/status')
  setupStatus() {
    return this.auth.setupStatus();
  }

  @Post('setup')
  @HttpCode(200)
  async setup(@Body() dto: PortalSetupDto, @Req() req: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.setup(dto, clientIp(req), req.headers?.['user-agent']);
    this.setCookies(res, result.token, result.csrf);
    return { admin: result.admin, csrfToken: result.csrf, expiresAt: result.expiresAt };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: PortalLoginDto, @Req() req: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto.pin, clientIp(req), req.headers?.['user-agent']);
    this.setCookies(res, result.token, result.csrf);
    return { admin: result.admin, csrfToken: result.csrf, expiresAt: result.expiresAt };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.logout(req.cookies?.[ADMIN_COOKIE], clientIp(req));
    res.clearCookie(ADMIN_COOKIE, { path: '/' });
    res.clearCookie(ADMIN_CSRF_COOKIE, { path: '/' });
    return result;
  }

  private setCookies(res: Response, token: string, csrf: string) {
    const ttl = sessionTtlMs();
    res.cookie(ADMIN_COOKIE, token, { ...cookieBase(), maxAge: ttl });
    res.cookie(ADMIN_CSRF_COOKIE, csrf, { ...cookieBase(), httpOnly: false, maxAge: ttl });
  }

  // ------------------------------------------------------------------ session self-service
  @Get('me')
  @UseGuards(AdminSessionGuard)
  me(@Req() req: any) {
    return { admin: req.admin, isOwner: req.admin?.role === 'OWNER', expiresAt: req.adminSession?.expiresAt, csrfToken: req.adminSession?.csrfToken };
  }

  @Post('change-pin')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  async changePin(@Body() dto: PortalChangePinDto, @Req() req: any, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.changePin(req.admin.id, dto.currentPin, dto.newPin, clientIp(req), req.admin.name);
    res.clearCookie(ADMIN_COOKIE, { path: '/' });
    res.clearCookie(ADMIN_CSRF_COOKIE, { path: '/' });
    return result;
  }

  // ------------------------------------------------------------------ overview
  @Get('overview')
  @UseGuards(AdminSessionGuard)
  overview() {
    return this.insights.overview();
  }

  // ------------------------------------------------------------------ students
  @Get('students')
  @UseGuards(AdminSessionGuard)
  students(@Query() q: any) {
    return this.insights.listStudents({ q: q.q, status: q.status, page: q.page });
  }

  @Get('students/:id')
  @UseGuards(AdminSessionGuard)
  student(@Param('id') id: string) {
    return this.insights.studentDetail(id);
  }

  @Post('students/:id/suspend')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  suspend(@Param('id') id: string, @Body() dto: PortalSuspendDto, @Req() req: any) {
    return this.insights.setStudentSuspended(id, true, dto.reason, req.admin, clientIp(req));
  }

  @Post('students/:id/reactivate')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  reactivate(@Param('id') id: string, @Req() req: any) {
    return this.insights.setStudentSuspended(id, false, undefined, req.admin, clientIp(req));
  }

  // ------------------------------------------------------------------ courses / modules / topics
  @Get('courses')
  @UseGuards(AdminSessionGuard)
  courses() {
    return this.catalog.listCourses();
  }

  @Post('modules')
  @UseGuards(AdminSessionGuard)
  createModule(@Body() body: any, @Req() req: any) {
    return this.catalog.createModule(body, req.admin, clientIp(req));
  }

  @Patch('modules/:id')
  @UseGuards(AdminSessionGuard)
  updateModule(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.catalog.updateModule(id, body, req.admin, clientIp(req));
  }

  @Post('modules/:id/publish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  publishModule(@Param('id') id: string, @Req() req: any) {
    return this.catalog.setModulePublished(id, true, req.admin, clientIp(req));
  }

  @Post('modules/:id/unpublish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  unpublishModule(@Param('id') id: string, @Req() req: any) {
    return this.catalog.setModulePublished(id, false, req.admin, clientIp(req));
  }

  @Get('topics')
  @UseGuards(AdminSessionGuard)
  topics(@Query() q: any) {
    return this.catalog.listTopics({ language: q.language, moduleId: q.moduleId, q: q.q, status: q.status });
  }

  @Post('topics')
  @UseGuards(AdminSessionGuard)
  createTopic(@Body() body: any, @Req() req: any) {
    return this.catalog.createTopic(body, req.admin, clientIp(req));
  }

  @Get('topics/:id')
  @UseGuards(AdminSessionGuard)
  topic(@Param('id') id: string) {
    return this.catalog.getTopic(id);
  }

  @Patch('topics/:id')
  @UseGuards(AdminSessionGuard)
  updateTopic(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.catalog.updateTopic(id, body, req.admin, clientIp(req));
  }

  @Post('topics/:id/publish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  publishTopic(@Param('id') id: string, @Req() req: any) {
    return this.catalog.setTopicPublished(id, true, req.admin, clientIp(req));
  }

  @Post('topics/:id/unpublish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  unpublishTopic(@Param('id') id: string, @Req() req: any) {
    return this.catalog.setTopicPublished(id, false, req.admin, clientIp(req));
  }

  @Get('topics/:id/preview')
  @UseGuards(AdminSessionGuard)
  previewTopic(@Param('id') id: string) {
    return this.catalog.previewTopic(id);
  }

  // ------------------------------------------------------------------ arena problems
  @Get('problems')
  @UseGuards(AdminSessionGuard)
  problems(@Query() q: any) {
    return this.catalog.listProblems({ q: q.q, level: q.level, published: q.published, page: q.page });
  }

  @Get('problems/meta/options')
  @UseGuards(AdminSessionGuard)
  problemOptions() {
    return { visualizers: VISUAL_KINDS, starterLangs: STARTER_LANGS, levels: [1, 2, 3, 4, 5], difficulties: ['BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'] };
  }

  @Post('problems')
  @UseGuards(AdminSessionGuard)
  createProblem(@Body() body: any, @Req() req: any) {
    return this.catalog.createProblem(body, req.admin, clientIp(req));
  }

  @Get('problems/:id')
  @UseGuards(AdminSessionGuard)
  problem(@Param('id') id: string) {
    return this.catalog.getProblem(id);
  }

  @Patch('problems/:id')
  @UseGuards(AdminSessionGuard)
  updateProblem(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.catalog.updateProblem(id, body, req.admin, clientIp(req));
  }

  @Post('problems/:id/publish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  publishProblem(@Param('id') id: string, @Req() req: any) {
    return this.catalog.setProblemPublished(id, true, req.admin, clientIp(req));
  }

  @Post('problems/:id/unpublish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  unpublishProblem(@Param('id') id: string, @Req() req: any) {
    return this.catalog.setProblemPublished(id, false, req.admin, clientIp(req));
  }

  @Get('problems/:id/preview')
  @UseGuards(AdminSessionGuard)
  previewProblem(@Param('id') id: string) {
    return this.catalog.previewProblem(id);
  }

  // ------------------------------------------------------------------ submissions
  @Get('submissions')
  @UseGuards(AdminSessionGuard)
  submissions(@Query() q: any) {
    return this.insights.listSubmissions({ source: q.source, status: q.status, page: q.page });
  }

  @Get('submissions/:source/:id')
  @UseGuards(AdminSessionGuard)
  submission(@Param('source') source: string, @Param('id') id: string) {
    return this.insights.submissionDetail(source, id);
  }

  // ------------------------------------------------------------------ exams / projects / analytics
  @Get('exams')
  @UseGuards(AdminSessionGuard)
  exams() {
    return this.insights.listExams();
  }

  @Get('projects')
  @UseGuards(AdminSessionGuard)
  projects() {
    return this.insights.projects();
  }

  @Get('analytics')
  @UseGuards(AdminSessionGuard)
  analytics() {
    return this.insights.analytics();
  }

  // ------------------------------------------------------------------ settings (owner: platform settings)
  @Get('settings')
  @UseGuards(AdminSessionGuard)
  settings() {
    return this.insights.getSettings();
  }

  @Put('settings')
  @UseGuards(AdminSessionGuard)
  updateSettings(@Body() dto: PortalSettingsDto, @Req() req: any) {
    assertOwner(req.admin);
    return this.insights.updateSettings(dto, req.admin, clientIp(req));
  }

  // ------------------------------------------------------------------ owner: admins + audit log
  @Get('admins')
  @UseGuards(AdminSessionGuard)
  admins(@Req() req: any) {
    assertOwner(req.admin);
    return this.auth.listAdmins();
  }

  @Post('admins')
  @UseGuards(AdminSessionGuard)
  createAdmin(@Body() dto: PortalCreateAdminDto, @Req() req: any) {
    assertOwner(req.admin);
    return this.auth.createAdmin(dto.name, dto.pin, req.admin, clientIp(req));
  }

  @Patch('admins/:id')
  @UseGuards(AdminSessionGuard)
  setAdminActive(@Param('id') id: string, @Body() dto: PortalAdminActiveDto, @Req() req: any) {
    assertOwner(req.admin);
    return this.auth.setAdminActive(id, dto.active, req.admin, clientIp(req));
  }

  @Post('admins/:id/reset-pin')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  resetPin(@Param('id') id: string, @Body() dto: PortalResetPinDto, @Req() req: any) {
    assertOwner(req.admin);
    return this.auth.resetAdminPin(id, dto.pin, req.admin, clientIp(req));
  }

  // ------------------------------------------------------------------ final exam definitions (G2c)
  @Get('final-exams')
  @UseGuards(AdminSessionGuard)
  finalExamList() {
    return this.examAdmin.list();
  }

  @Get('final-exams/:id')
  @UseGuards(AdminSessionGuard)
  finalExamDetail(@Param('id') id: string) {
    return this.examAdmin.detail(id);
  }

  @Post('final-exams')
  @UseGuards(AdminSessionGuard)
  finalExamCreate(@Body() body: any, @Req() req: any) {
    return this.examAdmin.create(body, req.admin, clientIp(req));
  }

  @Patch('final-exams/:id')
  @UseGuards(AdminSessionGuard)
  finalExamUpdate(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.examAdmin.update(id, body, req.admin, clientIp(req));
  }

  @Post('final-exams/:id/publish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  finalExamPublish(@Param('id') id: string, @Req() req: any) {
    return this.examAdmin.publish(id, req.admin, clientIp(req));
  }

  @Post('final-exams/:id/unpublish')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  finalExamUnpublish(@Param('id') id: string, @Req() req: any) {
    return this.examAdmin.unpublish(id, req.admin, clientIp(req));
  }

  @Post('final-exams/:id/archive')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  finalExamArchive(@Param('id') id: string, @Req() req: any) {
    return this.examAdmin.archive(id, req.admin, clientIp(req));
  }

  @Post('final-exams/:id/restore')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  finalExamRestore(@Param('id') id: string, @Req() req: any) {
    return this.examAdmin.restore(id, req.admin, clientIp(req));
  }

  /** Queue a certificate e-mail (async, retries + dead-letter). Duplicate requests are ignored while one is pending. */
  @Post('certificates/:id/email/queue')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  certificateEmailQueue(@Param('id') id: string, @Req() req: any) {
    return this.certs.enqueueEmail(id, req.admin, clientIp(req));
  }

  @Post('certificates/:id/email')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  certificateEmail(@Param('id') id: string, @Req() req: any) {
    return this.certs.deliverEmail(id, { manual: true, actor: req.admin, ip: clientIp(req) });
  }

  // ------------------------------------------------------------------ certificates (G2)
  @Get('certificates/stats')
  @UseGuards(AdminSessionGuard)
  certificateStats() {
    return this.certs.adminStats();
  }

  @Get('certificates')
  @UseGuards(AdminSessionGuard)
  certificateList(@Query('q') q?: string, @Query('status') status?: string, @Query('page') page?: string) {
    return this.certs.adminList({ q, status, page: Number(page) || 1 });
  }

  @Get('certificates/:id')
  @UseGuards(AdminSessionGuard)
  certificateDetail(@Param('id') id: string) {
    return this.certs.adminDetail(id);
  }

  @Post('certificates/:id/revoke')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  certificateRevoke(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.certs.revoke(id, body?.reason, req.admin, clientIp(req));
  }

  @Post('certificates/:id/reinstate')
  @HttpCode(200)
  @UseGuards(AdminSessionGuard)
  certificateReinstate(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.certs.reinstate(id, body?.reason, req.admin, clientIp(req));
  }

  @Get('audit')
  @UseGuards(AdminSessionGuard)
  audit(@Req() req: any, @Query('limit') limit?: string) {
    assertOwner(req.admin);
    return this.auth.listAudit(Number(limit) || 120);
  }
}
