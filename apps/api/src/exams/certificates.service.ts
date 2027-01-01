import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { JobsService } from '../jobs/jobs.service';
import { renderCertificatePdf } from './certificate-pdf';
import { isCertificateCode, makeCertificateCode } from './exams.util';
import { sendCertificateMail, smtpConfigFromEnv } from './certificate-mailer';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const QRCode: any = require('qrcode');

type AdminActor = { id: string; name: string };

@Injectable()
export class CertificatesService {
  private readonly log = new Logger('Certificates');
  constructor(
    private readonly prisma: PrismaService,
    private readonly jobs: JobsService,
  ) {}

  /** Registers the certificate e-mail job handler (idempotent: never re-sends a SENT certificate). */
  onModuleInit() {
    this.jobs.register('certificate.email', async (payload: { certificateId: string }) => {
      const cert = await this.prisma.certificate.findUnique({ where: { id: payload.certificateId }, select: { id: true, status: true, emailStatus: true, emailAttempts: true } });
      if (!cert) return 'done';                    // certificate no longer exists → nothing to send
      if (cert.emailStatus === 'SENT') return 'done'; // already delivered → never duplicate
      if (cert.status !== 'VALID') return 'done';  // revoked → do not send
      const max = Math.max(1, Number(process.env.CERT_EMAIL_MAX_ATTEMPTS || 5));
      if (cert.emailAttempts >= max) return 'dead';
      const r: any = await this.deliverEmail(cert.id, {});
      if (r.status === 'SENT') return 'done';
      if (r.status === 'SKIPPED') return 'dead';   // SMTP removed on this host → dead-letter, keep status visible
      return 'retry';
    });
  }

  storageDir(): string {
    const dir = process.env.CERT_STORAGE_DIR || join(process.cwd(), 'storage', 'certificates');
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    return dir;
  }

  webUrl(): string {
    const raw = process.env.PUBLIC_WEB_URL || (process.env.WEB_ORIGIN || 'http://localhost:3000').split(',')[0];
    return raw.trim().replace(/\/+$/, '');
  }

  verifyUrl(code: string): string {
    return `${this.webUrl()}/verify/${code}`;
  }

  private publicPdfUrl(code: string): string {
    return `/api/v1/verify/${code}/pdf`;
  }

  // ── issuance (only called by the exam engine after a real pass) ────────────────────────────────
  async issueForExam(userId: string, exam: { slug: string; scope: string; kind: string; languageKey: string | null; title: string }, attempt: { percent: number }) {
    const existing = await this.prisma.certificate.findUnique({ where: { userId_scope: { userId, scope: exam.scope } } });
    if (existing) return { certificate: existing, created: false };

    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { name: true, username: true } });
    if (!user) throw new NotFoundException('User not found');

    let cert: any = null;
    for (let i = 0; i < 5 && !cert; i++) {
      try {
        const code = makeCertificateCode();
        cert = await this.prisma.certificate.create({
          data: {
            code,
            userId,
            scope: exam.scope,
            type: exam.kind === 'DSA' ? 'DSA' : 'TRACK',
            languageKey: exam.languageKey,
            courseTitle: exam.title,
            recipientName: (user.name || user.username || 'DSA MONSTER Student').trim(),
            examSlug: exam.slug,
            scorePercent: attempt.percent,
          },
        });
      } catch (e: any) {
        if (e?.code !== 'P2002') throw e; // unique collision → retry; anything else bubbles up
      }
    }
    if (!cert) throw new ConflictException({ code: 'CERT_CODE_COLLISION', message: 'Could not allocate a certificate code, try again.' });

    await this.addEvent(cert.id, 'ISSUED', { actorType: 'SYSTEM', actorName: `final exam: ${exam.slug}` });
    try {
      await this.ensurePdf(cert);
    } catch (e) {
      this.log.warn(`PDF render failed for ${cert.code}: ${(e as Error).message}`);
    }
    // Delivery is decoupled from issuance: with SMTP configured the e-mail goes through the Redis job queue
    // (bounded retries + dead-letter); without SMTP it is recorded as SKIPPED. Issuance never fails on e-mail.
    try {
      if (smtpConfigFromEnv()) {
        const q = await this.jobs.enqueue('certificate.email', { certificateId: cert.id }, { idempotencyKey: `cert-email:${cert.id}`, maxAttempts: Math.max(1, Number(process.env.CERT_EMAIL_MAX_ATTEMPTS || 5)) });
        if (!q.queued && !q.duplicate) await this.deliverEmail(cert.id, {}); // queue unavailable → inline fallback
      } else {
        await this.deliverEmail(cert.id, {});
      }
    } catch (e) {
      this.log.warn(`Certificate email skipped for ${cert.code}: ${(e as Error).message}`);
    }
    return { certificate: cert, created: true };
  }

  async ensurePdf(cert: any): Promise<Buffer> {
    const dir = this.storageDir();
    const fileName = cert.pdfPath ? cert.pdfPath.split(/[\\/]/).pop()! : `${cert.code}.pdf`;
    const full = join(dir, fileName);
    if (existsSync(full)) return readFileSync(full);
    const buf = await renderCertificatePdf({
      recipientName: cert.recipientName,
      courseTitle: cert.courseTitle,
      code: cert.code,
      issuedAt: cert.issuedAt,
      scorePercent: cert.scorePercent,
      type: cert.type,
      languageKey: cert.languageKey,
      verifyUrl: this.verifyUrl(cert.code),
    });
    writeFileSync(full, buf);
    if (!cert.pdfPath) await this.prisma.certificate.update({ where: { id: cert.id }, data: { pdfPath: `certificates/${fileName}` } });
    return buf;
  }

  private async addEvent(certificateId: string, action: string, opts: { reason?: string | null; actorId?: string | null; actorName?: string | null; actorType?: string } = {}) {
    await this.prisma.certificateEvent.create({
      data: { certificateId, action, reason: opts.reason ?? null, actorId: opts.actorId ?? null, actorName: opts.actorName ?? null, actorType: opts.actorType ?? 'SYSTEM' },
    });
  }

  private async audit(actor: AdminActor, action: string, target: string, detail: any, ip?: string) {
    await this.prisma.adminAuditLog.create({ data: { adminId: actor.id, adminName: actor.name, action, target, detail, ip: ip ?? null } });
  }

  /**
   * Optional e-mail delivery. Auto path never throws; manual path (admin "send / retry") reports errors.
   * Status transitions: PENDING → SENT | FAILED | SKIPPED (SMTP not configured). Attempts are capped.
   */
  async deliverEmail(certId: string, opts: { manual?: boolean; actor?: AdminActor; ip?: string } = {}) {
    const cert = await this.prisma.certificate.findUnique({ where: { id: certId }, include: { user: { select: { email: true, name: true, username: true } } } });
    if (!cert) throw new NotFoundException({ code: 'CERT_NOT_FOUND', message: 'Certificate not found' });
    const max = Math.max(1, Number(process.env.CERT_EMAIL_MAX_ATTEMPTS || 5));
    if (cert.status !== 'VALID') {
      if (opts.manual) throw new ConflictException({ code: 'CERT_NOT_ACTIVE', message: 'Only VALID certificates can be emailed.' });
      return { status: cert.emailStatus, skipped: 'not_valid' };
    }
    if (cert.emailStatus === 'SENT' && !opts.manual) return { status: 'SENT' };
    // the retry cap is enforced before configuration: an exhausted certificate never attempts delivery again
    if (cert.emailAttempts >= max) {
      if (opts.manual) throw new BadRequestException({ code: 'EMAIL_RETRY_LIMIT', message: 'E-mail retry limit reached (' + max + ' attempts).' });
      return { status: cert.emailStatus, skipped: 'attempts_exhausted' };
    }
    const cfg = smtpConfigFromEnv();
    if (!cfg) {
      await this.prisma.certificate.update({ where: { id: certId }, data: { emailStatus: 'SKIPPED', emailLastError: 'SMTP is not configured on the API host' } });
      if (opts.manual) throw new BadRequestException({ code: 'EMAIL_NOT_CONFIGURED', message: 'SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM on the API host.' });
      return { status: 'SKIPPED' };
    }
    const attempts = cert.emailAttempts + 1;
    try {
      const pdf = await this.ensurePdf(cert);
      await sendCertificateMail(cfg, { to: cert.user.email, name: cert.user.name || cert.user.username || 'Monster', courseTitle: cert.courseTitle, code: cert.code, verifyUrl: this.verifyUrl(cert.code), scorePercent: cert.scorePercent, issuedAt: cert.issuedAt, pdf });
      await this.prisma.certificate.update({ where: { id: certId }, data: { emailStatus: 'SENT', emailAttempts: attempts, emailLastError: null, emailedAt: new Date() } });
      if (opts.manual && opts.actor) await this.audit(opts.actor, 'certificate.email_sent', cert.code, { attempt: attempts }, opts.ip);
      return { status: 'SENT', attempts };
    } catch (e: any) {
      const msg = String(e?.message || 'SMTP delivery failed').slice(0, 400);
      await this.prisma.certificate.update({ where: { id: certId }, data: { emailStatus: 'FAILED', emailAttempts: attempts, emailLastError: msg } });
      if (opts.manual) throw new BadRequestException({ code: 'EMAIL_SEND_FAILED', message: 'SMTP delivery failed: ' + msg, attempts });
      return { status: 'FAILED', attempts, error: msg };
    }
  }

  /** Queues a certificate e-mail through the job queue (bounded retries, dead-letter, idempotent per certificate). */
  async enqueueEmail(certId: string, actor?: AdminActor, ip?: string) {
    const cert = await this.prisma.certificate.findUnique({ where: { id: certId }, select: { id: true, code: true, status: true, emailStatus: true } });
    if (!cert) throw new NotFoundException({ code: 'CERT_NOT_FOUND', message: 'Certificate not found' });
    if (cert.status !== 'VALID') throw new ConflictException({ code: 'CERT_NOT_ACTIVE', message: 'Only VALID certificates can be emailed.' });
    if (cert.emailStatus === 'SENT') return { queued: false, duplicate: false, reason: 'ALREADY_SENT' };
    if (!smtpConfigFromEnv()) throw new BadRequestException({ code: 'EMAIL_NOT_CONFIGURED', message: 'SMTP is not configured on the API host.' });
    const max = Math.max(1, Number(process.env.CERT_EMAIL_MAX_ATTEMPTS || 5));
    const q = await this.jobs.enqueue('certificate.email', { certificateId: cert.id }, { idempotencyKey: `cert-email:${cert.id}`, maxAttempts: max });
    if (!q.queued && !q.duplicate) throw new ServiceUnavailableException({ code: 'QUEUE_UNAVAILABLE', message: 'The job queue is not available on this host. Use the direct send button instead.' });
    if (actor) await this.audit(actor, 'certificate.email_queued', cert.code, { duplicate: !!q.duplicate }, ip);
    return { queued: q.queued, duplicate: !!q.duplicate };
  }

  // ── student ───────────────────────────────────────────────────────────────────────────────────
  async myCertificates(userId: string) {
    const rows = await this.prisma.certificate.findMany({ where: { userId }, orderBy: { issuedAt: 'desc' } });
    return rows.map((c) => ({
      code: c.code, type: c.type, scope: c.scope, languageKey: c.languageKey, courseTitle: c.courseTitle, recipientName: c.recipientName,
      scorePercent: c.scorePercent, issuedAt: c.issuedAt, status: c.status, revokedAt: c.revokedAt,
      verifyUrl: this.verifyUrl(c.code), pdfUrl: c.status === 'VALID' ? this.publicPdfUrl(c.code) : null,
    }));
  }

  // ── public verification (no auth) ─────────────────────────────────────────────────────────────
  async publicVerify(code: string) {
    const clean = String(code || '').toUpperCase();
    const base = { code: clean, verificationUrl: this.verifyUrl(clean) };
    if (!isCertificateCode(clean)) return { found: false, valid: false, status: 'NOT_FOUND', ...base };
    const cert = await this.prisma.certificate.findUnique({ where: { code: clean } });
    if (!cert) return { found: false, valid: false, status: 'NOT_FOUND', ...base };
    if (cert.status !== 'VALID') {
      // revoked: show status only — no personal details
      return { found: true, valid: false, status: cert.status, revokedAt: cert.revokedAt, issuedAt: cert.issuedAt, courseTitle: cert.courseTitle, type: cert.type, ...base };
    }
    return {
      found: true, valid: true, status: 'VALID', recipientName: cert.recipientName, courseTitle: cert.courseTitle, type: cert.type,
      scope: cert.scope, languageKey: cert.languageKey, issuedAt: cert.issuedAt, scorePercent: cert.scorePercent,
      pdfUrl: this.publicPdfUrl(cert.code), qrUrl: `/api/v1/verify/${cert.code}/qr`, ...base,
    };
  }

  async publicPdf(code: string): Promise<{ buffer: Buffer; code: string }> {
    const clean = String(code || '').toUpperCase();
    const cert = await this.prisma.certificate.findUnique({ where: { code: clean } });
    if (!cert || cert.status !== 'VALID') throw new NotFoundException({ code: 'CERT_NOT_AVAILABLE', message: 'No valid certificate with this code.' });
    const buffer = await this.ensurePdf(cert);
    return { buffer, code: cert.code };
  }

  async publicQr(code: string): Promise<Buffer> {
    const clean = String(code || '').toUpperCase();
    const cert = await this.prisma.certificate.findUnique({ where: { code: clean }, select: { code: true } });
    if (!cert) throw new NotFoundException({ code: 'CERT_NOT_FOUND', message: 'No certificate with this code.' });
    return QRCode.toBuffer(this.verifyUrl(cert.code), { type: 'png', errorCorrectionLevel: 'M', margin: 1, width: 360 });
  }

  // ── admin ─────────────────────────────────────────────────────────────────────────────────────
  async adminList(opts: { q?: string; status?: string; page?: number }) {
    const page = Math.max(1, Number(opts.page) || 1);
    const take = 20;
    const where: any = {};
    if (opts.status && ['VALID', 'REVOKED'].includes(opts.status)) where.status = opts.status;
    if (opts.q) {
      const q = opts.q.trim();
      where.OR = [
        { code: { contains: q.toUpperCase(), mode: 'insensitive' } },
        { recipientName: { contains: q, mode: 'insensitive' } },
        { courseTitle: { contains: q, mode: 'insensitive' } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
      ];
    }
    const [total, rows] = await Promise.all([
      this.prisma.certificate.count({ where }),
      this.prisma.certificate.findMany({ where, orderBy: { issuedAt: 'desc' }, skip: (page - 1) * take, take, include: { user: { select: { email: true, name: true, username: true } } } }),
    ]);
    return {
      page, pages: Math.max(1, Math.ceil(total / take)), total,
      rows: rows.map((c) => ({
        id: c.id, code: c.code, recipientName: c.recipientName, studentEmail: c.user.email, username: c.user.username, courseTitle: c.courseTitle,
        type: c.type, scope: c.scope, scorePercent: c.scorePercent, issuedAt: c.issuedAt, status: c.status, revokedAt: c.revokedAt, revokedReason: c.revokedReason, emailStatus: c.emailStatus,
      })),
    };
  }

  async adminStats() {
    const [total, valid, revoked, byType, byScope, last30, events] = await Promise.all([
      this.prisma.certificate.count(),
      this.prisma.certificate.count({ where: { status: 'VALID' } }),
      this.prisma.certificate.count({ where: { status: 'REVOKED' } }),
      this.prisma.certificate.groupBy({ by: ['type'], _count: { _all: true } }),
      this.prisma.certificate.groupBy({ by: ['scope'], _count: { _all: true } }),
      this.prisma.certificate.count({ where: { issuedAt: { gte: new Date(Date.now() - 30 * 24 * 3600 * 1000) } } }),
      this.prisma.certificateEvent.groupBy({ by: ['action'], _count: { _all: true } }),
    ]);
    const map = (rows: any[]) => Object.fromEntries(rows.map((r) => [r.type ?? r.scope ?? r.action, r._count._all]));
    return { total, valid, revoked, issuedLast30Days: last30, byType: map(byType), byScope: map(byScope), events: map(events) };
  }

  async adminDetail(id: string) {
    const cert = await this.prisma.certificate.findUnique({
      where: { id },
      include: { user: { select: { id: true, email: true, name: true, username: true } }, events: { orderBy: { createdAt: 'asc' } } },
    });
    if (!cert) throw new NotFoundException({ code: 'CERT_NOT_FOUND', message: 'Certificate not found' });
    const attempts = await this.prisma.finalExamAttempt.findMany({ where: { userId: cert.userId, exam: { scope: cert.scope } }, orderBy: { startedAt: 'desc' }, take: 10 });
    return {
      id: cert.id, code: cert.code, status: cert.status, type: cert.type, scope: cert.scope, courseTitle: cert.courseTitle, recipientName: cert.recipientName,
      scorePercent: cert.scorePercent, issuedAt: cert.issuedAt, revokedAt: cert.revokedAt, revokedReason: cert.revokedReason, revokedBy: cert.revokedBy,
      emailStatus: cert.emailStatus, emailAttempts: cert.emailAttempts, emailLastError: cert.emailLastError, emailedAt: cert.emailedAt,
      examSlug: cert.examSlug, verifyUrl: this.verifyUrl(cert.code), hasPdf: !!cert.pdfPath,
      student: { email: cert.user.email, name: cert.user.name, username: cert.user.username },
      events: cert.events.map((e) => ({ id: e.id, action: e.action, reason: e.reason, actorType: e.actorType, actorName: e.actorName, createdAt: e.createdAt })),
      attempts: attempts.map((a) => ({ id: a.id, startedAt: a.startedAt, submittedAt: a.submittedAt, status: a.status, percent: a.percent, passed: a.passed })),
    };
  }

  async revoke(id: string, reasonRaw: string, actor: AdminActor, ip?: string) {
    const reason = String(reasonRaw ?? '').trim();
    if (reason.length < 3) throw new BadRequestException({ code: 'REASON_REQUIRED', message: 'A reason (at least 3 characters) is required to revoke a certificate.' });
    if (reason.length > 500) throw new BadRequestException({ code: 'REASON_TOO_LONG', message: 'Reason must be at most 500 characters.' });
    const cert = await this.prisma.certificate.findUnique({ where: { id } });
    if (!cert) throw new NotFoundException({ code: 'CERT_NOT_FOUND', message: 'Certificate not found' });
    if (cert.status !== 'VALID') throw new ConflictException({ code: 'CERT_NOT_ACTIVE', message: 'Only a VALID certificate can be revoked.' });
    const now = new Date();
    const updated = await this.prisma.certificate.update({ where: { id }, data: { status: 'REVOKED', revokedAt: now, revokedReason: reason, revokedBy: actor.name } });
    await this.addEvent(id, 'REVOKED', { reason, actorId: actor.id, actorName: actor.name, actorType: 'ADMIN' });
    await this.audit(actor, 'certificate.revoked', cert.code, { reason }, ip);
    return updated;
  }

  async reinstate(id: string, reasonRaw: string, actor: AdminActor, ip?: string) {
    const reason = String(reasonRaw ?? '').trim();
    if (reason.length < 3) throw new BadRequestException({ code: 'REASON_REQUIRED', message: 'A reason (at least 3 characters) is required to reinstate a certificate.' });
    if (reason.length > 500) throw new BadRequestException({ code: 'REASON_TOO_LONG', message: 'Reason must be at most 500 characters.' });
    const cert = await this.prisma.certificate.findUnique({ where: { id } });
    if (!cert) throw new NotFoundException({ code: 'CERT_NOT_FOUND', message: 'Certificate not found' });
    if (cert.status !== 'REVOKED') throw new ConflictException({ code: 'CERT_NOT_REVOKED', message: 'Only a REVOKED certificate can be reinstated.' });
    const updated = await this.prisma.certificate.update({ where: { id }, data: { status: 'VALID', revokedAt: null, revokedReason: null, revokedBy: null } });
    await this.addEvent(id, 'REINSTATED', { reason, actorId: actor.id, actorName: actor.name, actorType: 'ADMIN' });
    await this.audit(actor, 'certificate.reinstated', cert.code, { reason }, ip);
    return updated;
  }
}
