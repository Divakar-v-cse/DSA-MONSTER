import {
  BadRequestException, ConflictException, ForbiddenException, HttpException, HttpStatus, Injectable,
  NotFoundException, UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { hashPin, pinProblems, randomToken, safeEqual, sessionTtlMs, sha256, verifyPin } from './portal.util';
import { RateLimitService } from '../ratelimit/ratelimit.service';
import type { PortalAdmin } from './portal.guard';

const MAX_FAILED = () => Math.max(3, Number(process.env.ADMIN_MAX_FAILED || 5));
const LOCK_MS = () => Math.max(10_000, Number(process.env.ADMIN_LOCK_MS || 15 * 60 * 1000));

const lockedError = (retryAfter: number) =>
  new HttpException(
    { code: 'ADMIN_LOCKED', message: `Too many failed attempts. Try again in ${Math.max(1, Math.ceil(retryAfter / 60))} minute(s).`, retryAfter },
    HttpStatus.LOCKED,
  );
const rateError = (retryAfter: number) =>
  new HttpException({ code: 'ADMIN_RATE_LIMITED', message: `Too many attempts from this address. Try again in ${retryAfter} second(s).`, retryAfter }, HttpStatus.TOO_MANY_REQUESTS);

/**
 * Admin portal authentication: first-time owner setup, PIN login, sessions, PIN changes, owner-level
 * admin management and the audit trail. The PIN is only ever stored as an Argon2id hash.
 */
@Injectable()
export class PortalAuthService {
  // Shared (Redis) limits — same values as before: login 12/5min per IP, setup 8/10min per IP, PIN change 10/5min per admin.
  constructor(
    private readonly prisma: PrismaService,
    private readonly rl: RateLimitService,
  ) {}

  // ------------------------------------------------------------------ setup
  async setupStatus() {
    const admins = await this.prisma.admin.count();
    const secret = process.env.ADMIN_SETUP_SECRET || '';
    return { setupRequired: admins === 0, setupEnabled: secret.length >= 16, ownerExists: admins > 0 };
  }

  async setup(dto: { setupSecret: string; pin: string; name?: string }, ip: string, ua?: string) {
    const setupHit = await this.rl.hit('admin-setup', ip, 10 * 60 * 1000, 8);
    if (!setupHit.allowed) throw rateError(setupHit.retryAfter);

    if ((await this.prisma.admin.count()) > 0) {
      throw new ConflictException({ code: 'SETUP_ALREADY_COMPLETED', message: 'The owner account already exists. Sign in with your PIN.' });
    }
    const secret = process.env.ADMIN_SETUP_SECRET || '';
    if (secret.length < 16) {
      throw new HttpException(
        { code: 'SETUP_DISABLED', message: 'Initial setup is disabled on this server. Configure ADMIN_SETUP_SECRET (16+ characters) in the API environment and restart the API.' },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
    if (!safeEqual(String(dto.setupSecret || ''), secret)) {
      await this.audit(null, 'setup.denied', null, { reason: 'bad_setup_secret' }, ip);
      throw new ForbiddenException({ code: 'SETUP_SECRET_INVALID', message: 'Invalid setup secret.' });
    }
    const problems = pinProblems(dto.pin);
    if (problems.length) throw new BadRequestException({ code: 'PIN_TOO_WEAK', message: 'PIN is not strong enough: ' + problems.join(' '), problems });

    const pinHash = await hashPin(dto.pin);
    const admin = await this.prisma.admin.create({ data: { name: (dto.name || 'Owner').trim().slice(0, 80), role: 'OWNER', pinHash } });
    const session = await this.createSession(admin.id, ip, ua);
    await this.audit(admin.id, 'setup.owner_created', admin.id, { name: admin.name }, ip, admin.name);
    return { admin: { id: admin.id, name: admin.name, role: admin.role }, ...session };
  }

  // ------------------------------------------------------------------ login / logout
  private async createSession(adminId: string, ip: string, ua?: string) {
    const token = randomToken();
    const csrf = randomToken();
    const expiresAt = new Date(Date.now() + sessionTtlMs());
    await this.prisma.adminSession.create({
      data: { adminId, tokenHash: sha256(token), csrfToken: csrf, ip, userAgent: (ua || '').slice(0, 200), expiresAt },
    });
    return { token, csrf, expiresAt };
  }

  async login(pin: string, ip: string, ua?: string) {
    const loginHit = await this.rl.hit('admin-login', ip, 5 * 60 * 1000, 12);
    if (!loginHit.allowed) throw rateError(loginHit.retryAfter);

    const admins = await this.prisma.admin.findMany({ where: { active: true } });
    if (!admins.length) throw new UnauthorizedException({ code: 'SETUP_REQUIRED', message: 'No admin account exists yet. Complete the one-time setup first.' });

    const now = Date.now();
    const locked = admins.filter((a) => a.lockedUntil && a.lockedUntil.getTime() > now);
    if (locked.length === admins.length) {
      const until = Math.max(...locked.map((a) => a.lockedUntil!.getTime()));
      throw lockedError(Math.ceil((until - now) / 1000));
    }

    let match: (typeof admins)[number] | null = null;
    for (const admin of admins) {
      if (admin.lockedUntil && admin.lockedUntil.getTime() > now) continue;
      if (await verifyPin(admin.pinHash, String(pin))) { match = admin; break; }
    }

    if (!match) {
      if (admins.length === 1) {
        const admin = admins[0];
        const failed = admin.failedAttempts + 1;
        const lockNow = failed >= MAX_FAILED();
        await this.prisma.admin.update({
          where: { id: admin.id },
          data: { failedAttempts: lockNow ? 0 : failed, lockedUntil: lockNow ? new Date(now + LOCK_MS()) : admin.lockedUntil },
        });
        await this.audit(admin.id, lockNow ? 'login.locked' : 'login.failed', admin.id, { attempt: failed }, ip, admin.name);
        if (lockNow) throw lockedError(Math.ceil(LOCK_MS() / 1000));
      } else {
        await this.audit(null, 'login.failed', null, {}, ip);
      }
      throw new UnauthorizedException({ code: 'INVALID_PIN', message: 'Invalid PIN.' });
    }

    await this.rl.reset('admin-login', ip);
    await this.prisma.admin.update({ where: { id: match.id }, data: { failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } });
    const session = await this.createSession(match.id, ip, ua);
    await this.audit(match.id, 'login.success', match.id, {}, ip, match.name);
    return { admin: { id: match.id, name: match.name, role: match.role }, ...session };
  }

  async logout(token: string | undefined, ip: string) {
    if (token) {
      const session = await this.prisma.adminSession.findUnique({ where: { tokenHash: sha256(token) }, include: { admin: true } });
      if (session && !session.revokedAt) {
        await this.prisma.adminSession.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
        await this.audit(session.adminId, 'logout', session.adminId, {}, ip, session.admin?.name);
      }
    }
    return { ok: true };
  }

  // ------------------------------------------------------------------ self service
  async changePin(adminId: string, currentPin: string, newPin: string, ip: string, name?: string) {
    const pinHit = await this.rl.hit('admin-pin-change', adminId, 5 * 60 * 1000, 10);
    if (!pinHit.allowed) throw rateError(pinHit.retryAfter);
    const admin = await this.prisma.admin.findUnique({ where: { id: adminId } });
    if (!admin) throw new UnauthorizedException({ code: 'ADMIN_SESSION_INVALID', message: 'Admin account not found.' });
    if (!(await verifyPin(admin.pinHash, String(currentPin)))) {
      await this.audit(adminId, 'pin.change_failed', adminId, {}, ip, admin.name);
      throw new BadRequestException({ code: 'INVALID_CURRENT_PIN', message: 'Current PIN is incorrect.' });
    }
    if (currentPin === newPin) throw new BadRequestException({ code: 'PIN_REUSED', message: 'Choose a PIN that is different from the current one.' });
    const problems = pinProblems(newPin);
    if (problems.length) throw new BadRequestException({ code: 'PIN_TOO_WEAK', message: 'PIN is not strong enough: ' + problems.join(' '), problems });

    await this.prisma.admin.update({ where: { id: adminId }, data: { pinHash: await hashPin(newPin), failedAttempts: 0, lockedUntil: null } });
    await this.prisma.adminSession.updateMany({ where: { adminId, revokedAt: null }, data: { revokedAt: new Date() } });
    await this.audit(adminId, 'pin.changed', adminId, { sessionsRevoked: true }, ip, name || admin.name);
    return { ok: true, relogin: true };
  }

  // ------------------------------------------------------------------ owner: admins + audit
  async listAdmins() {
    const admins = await this.prisma.admin.findMany({ orderBy: { createdAt: 'asc' } });
    return admins.map((a) => ({
      id: a.id, name: a.name, role: a.role, active: a.active, lastLoginAt: a.lastLoginAt, lockedUntil: a.lockedUntil, createdAt: a.createdAt,
    }));
  }

  async createAdmin(name: string, pin: string, actor: PortalAdmin, ip: string) {
    const problems = pinProblems(pin);
    if (problems.length) throw new BadRequestException({ code: 'PIN_TOO_WEAK', message: 'PIN is not strong enough: ' + problems.join(' '), problems });
    const admin = await this.prisma.admin.create({ data: { name: name.trim().slice(0, 80), role: 'ADMIN', pinHash: await hashPin(pin) } });
    await this.audit(actor.id, 'admin.created', admin.id, { name: admin.name, role: admin.role }, ip, actor.name);
    return { id: admin.id, name: admin.name, role: admin.role, active: admin.active, createdAt: admin.createdAt };
  }

  async setAdminActive(id: string, active: boolean, actor: PortalAdmin, ip: string) {
    const target = await this.prisma.admin.findUnique({ where: { id } });
    if (!target) throw new NotFoundException({ code: 'ADMIN_NOT_FOUND', message: 'Admin not found.' });
    if (target.id === actor.id) throw new BadRequestException({ code: 'CANNOT_TARGET_SELF', message: 'You cannot deactivate your own account.' });
    if (target.role === 'OWNER' && !active) {
      const owners = await this.prisma.admin.count({ where: { role: 'OWNER', active: true, id: { not: target.id } } });
      if (owners === 0) throw new BadRequestException({ code: 'LAST_OWNER', message: 'The owner account cannot be deactivated.' });
    }
    await this.prisma.admin.update({ where: { id }, data: { active, lockedUntil: null, failedAttempts: 0 } });
    if (!active) await this.prisma.adminSession.updateMany({ where: { adminId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    await this.audit(actor.id, active ? 'admin.activated' : 'admin.deactivated', id, { name: target.name }, ip, actor.name);
    return { ok: true };
  }

  async resetAdminPin(id: string, pin: string, actor: PortalAdmin, ip: string) {
    const target = await this.prisma.admin.findUnique({ where: { id } });
    if (!target) throw new NotFoundException({ code: 'ADMIN_NOT_FOUND', message: 'Admin not found.' });
    if (target.id === actor.id) throw new BadRequestException({ code: 'USE_CHANGE_PIN', message: 'Change your own PIN from the security section.' });
    const problems = pinProblems(pin);
    if (problems.length) throw new BadRequestException({ code: 'PIN_TOO_WEAK', message: 'PIN is not strong enough: ' + problems.join(' '), problems });
    await this.prisma.admin.update({ where: { id }, data: { pinHash: await hashPin(pin), failedAttempts: 0, lockedUntil: null } });
    await this.prisma.adminSession.updateMany({ where: { adminId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    await this.audit(actor.id, 'admin.pin_reset', id, { name: target.name }, ip, actor.name);
    return { ok: true };
  }

  async audit(adminId: string | null, action: string, target: string | null, detail: Record<string, any>, ip: string, adminName?: string) {
    try {
      await this.prisma.adminAuditLog.create({ data: { adminId: adminId ?? undefined, adminName: adminName ?? null, action, target: target ?? undefined, detail: detail ?? {}, ip } });
    } catch {
      /* audit must never break the request */
    }
  }

  async listAudit(limit = 120) {
    const rows = await this.prisma.adminAuditLog.findMany({ orderBy: { createdAt: 'desc' }, take: Math.min(Math.max(1, limit), 300) });
    return rows.map((r) => ({ id: r.id, adminId: r.adminId, adminName: r.adminName, action: r.action, target: r.target, detail: r.detail, ip: r.ip, createdAt: r.createdAt }));
  }
}
