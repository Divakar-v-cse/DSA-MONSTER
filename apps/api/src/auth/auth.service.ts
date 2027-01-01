import { BadRequestException, ConflictException, ForbiddenException, HttpException, HttpStatus, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { levelProgress, levelFromXp, rankFromLevel } from '../common/xp';
import { RegisterDto, LoginDto } from './auth.dto';
import { RateLimitService } from '../ratelimit/ratelimit.service';
import { sendMail, smtpConfigFromEnv, webBaseUrl } from '../mail/mailer';
import { passwordResetTemplate, securityNoticeTemplate, verifyEmailTemplate } from '../mail/email-templates';

export const publicUser = (user: any) => {
  const { passwordHash, tokenVersion, ...safe } = user;
  const lp = levelProgress(safe.xp ?? 0);
  return { ...safe, level: safe.level ?? lp.level, rankInfo: rankFromLevel(safe.level ?? lp.level), levelProgress: lp };
};

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
const newToken = () => randomBytes(32).toString('hex'); // 256-bit, URL-safe hex
const VERIFY_TTL_MIN = 24 * 60;
const RESET_TTL_MIN = 30;

/** Same response for every forgot-password request — prevents e-mail enumeration. */
const WEAK = new Set(['password', 'password1', 'password123', 'password@123', 'passw0rd', 'passw0rd1', 'qwerty123', 'qwerty1234', '12345678', '123456789', 'abcdefgh', 'iloveyou', 'welcome1', 'admin@123', 'admin1234', 'monster123', 'dsa12345', 'letmein1']);
const weakPassword = (pw: string) => WEAK.has(String(pw || '').toLowerCase());
export const FORGOT_GENERIC = { ok: true, message: 'If an account exists for that email address, a password reset link is on its way. Check your inbox and spam folder.' };

@Injectable()
export class AuthService {
  private readonly log = new Logger('Auth');
  // Shared (Redis) sliding-window limits. Keys and limits match the previous in-memory policy.
  private static readonly W15 = 15 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly rl: RateLimitService,
  ) {}

  private static jwtTtlMs(): number {
    const raw = String(process.env.JWT_EXPIRES_IN || '7d').trim();
    const m = /^(\d+)\s*([smhd])$/.exec(raw);
    if (!m) return 7 * 24 * 3600 * 1000;
    const mult = ({ s: 1000, m: 60000, h: 3600000, d: 86400000 } as any)[m[2]];
    return Math.max(60_000, Number(m[1]) * mult);
  }

  /** Issues a JWT bound to a new UserSession row (jti). Every login creates a fresh session — no fixation. */
  private async issueSession(user: { id: string; email: string; role: string; username: string; tokenVersion?: number }, ip?: string, ua?: string) {
    const jti = randomBytes(18).toString('hex');
    const expiresAt = new Date(Date.now() + AuthService.jwtTtlMs());
    await this.prisma.userSession.create({
      data: { userId: user.id, jti, ip: ip ? String(ip).slice(0, 64) : null, userAgent: ua ? String(ua).slice(0, 200) : null, expiresAt },
    });
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role, username: user.username, sv: user.tokenVersion ?? 0, jti });
    return { accessToken, jti };
  }

  /** Best-effort security notice for a sign-in from an unseen address/browser. Never throws. */
  private async notifyNewSignIn(user: { id: string; email: string; name: string }, ip?: string, ua?: string) {
    try {
      const cfg = smtpConfigFromEnv();
      if (!cfg) return;
      const tpl = securityNoticeTemplate({
        name: user.name,
        event: 'a new sign-in to your DSA MONSTER account was detected',
        detail: `We noticed a sign-in from a browser or device we have not seen for your account before. Browser: ${String(ua || 'unknown').slice(0, 120)} · IP: ${String(ip || 'unknown').slice(0, 64)}`,
        when: new Date(),
        resetUrl: `${webBaseUrl()}/forgot-password`,
      });
      await sendMail(cfg, { to: user.email, ...tpl });
    } catch (e: any) {
      this.log.warn(`new sign-in notice failed for user ${user.id}: ${String(e?.message || e).slice(0, 100)}`);
    }
  }

  async register(dto: RegisterDto, ip?: string, ua?: string) {
    const portal = await this.prisma.setting.findUnique({ where: { key: 'portal' } });
    if (portal && (portal.value as any)?.registrationOpen === false) {
      throw new ForbiddenException({ code: 'REGISTRATION_CLOSED', message: 'New registrations are currently closed by the administrator.' });
    }
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim().toLowerCase();
    const existing = await this.prisma.user.findFirst({ where: { OR: [{ email }, { username }] }, select: { email: true, username: true } });
    if (existing) throw new ConflictException(existing.email === email ? 'An account with this email already exists' : 'That username is already taken');
    if (weakPassword(dto.password)) throw new BadRequestException({ code: 'PASSWORD_TOO_WEAK', message: 'That password is too common. Choose something unique.' });
    const passwordHash = await bcrypt.hash(dto.password, 11);
    const user = await this.prisma.user.create({
      data: {
        email, username, name: dto.name.trim(), passwordHash,
        college: dto.college?.trim() || 'Independent',
        avatarConfig: { skin: 'lime', horns: 'crystal', aura: 'spark', title: 'Rookie' },
      },
    });
    await this.sendVerification(user, ip);
    const { accessToken } = await this.issueSession(user, ip, ua);
    return { accessToken, user: publicUser(user) };
  }

  async login(dto: LoginDto, ip?: string, ua?: string) {
    const id = dto.identifier.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { username: id }] } });
    if (!user) throw new UnauthorizedException('Incorrect email/username or password');
    if (user.suspended) throw new ForbiddenException({ code: 'ACCOUNT_SUSPENDED', message: 'This account has been suspended by the administrator.' });
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Incorrect email/username or password');
    // New-device detection: a sign-in from an (ip, browser) pair never seen for this account triggers a security notice.
    const uaKey = ua ? String(ua).slice(0, 200) : null;
    const [known, hadAny] = await Promise.all([
      this.prisma.userSession.count({ where: { userId: user.id, ip: ip ?? null, userAgent: uaKey } }),
      this.prisma.userSession.count({ where: { userId: user.id } }),
    ]);
    const { accessToken } = await this.issueSession(user, ip, ua);
    if (hadAny > 0 && known === 0) void this.notifyNewSignIn(user, ip, ua);
    return { accessToken, user: publicUser(user) };
  }

  // ── sessions ────────────────────────────────────────────────────────────────────────────────────
  async logout(token: string | undefined) {
    if (!token) return { ok: true };
    try {
      const payload: any = await this.jwt.verifyAsync(token);
      if (payload?.jti) {
        await this.prisma.userSession.updateMany({ where: { jti: payload.jti, revokedAt: null }, data: { revokedAt: new Date(), revokedReason: 'logout' } });
      }
    } catch { /* expired or invalid token: nothing to revoke */ }
    return { ok: true };
  }

  async listSessions(userId: string, currentJti?: string) {
    const now = new Date();
    const rows = await this.prisma.userSession.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: now } },
      orderBy: { lastSeenAt: 'desc' },
      take: 50,
      select: { id: true, jti: true, ip: true, userAgent: true, createdAt: true, lastSeenAt: true, expiresAt: true },
    });
    return rows.map((r) => ({ id: r.id, ip: r.ip, userAgent: r.userAgent, createdAt: r.createdAt, lastSeenAt: r.lastSeenAt, expiresAt: r.expiresAt, current: !!currentJti && r.jti === currentJti }));
  }

  async revokeSession(userId: string, sessionId: string) {
    const row = await this.prisma.userSession.findFirst({ where: { id: sessionId, userId } });
    if (!row) throw new NotFoundException({ code: 'SESSION_NOT_FOUND', message: 'Session not found' });
    if (!row.revokedAt) await this.prisma.userSession.update({ where: { id: row.id }, data: { revokedAt: new Date(), revokedReason: 'user_revoked' } });
    return { ok: true };
  }

  async revokeOtherSessions(userId: string, currentJti?: string) {
    const res = await this.prisma.userSession.updateMany({ where: { userId, revokedAt: null, ...(currentJti ? { jti: { not: currentJti } } : {}) }, data: { revokedAt: new Date(), revokedReason: 'user_revoked_others' } });
    return { ok: true, revoked: res.count };
  }

  /** Global sign-out: revokes every session row and bumps tokenVersion so no previously issued JWT can pass the guard. */
  async signOutEverywhere(userId: string) {
    const now = new Date();
    const [res] = await this.prisma.$transaction([
      this.prisma.userSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now, revokedReason: 'sign_out_everywhere' } }),
      this.prisma.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } }),
    ]);
    this.log.log(`sign-out-everywhere for user ${userId}: ${res.count} session(s) revoked, tokenVersion bumped`);
    return { ok: true, revoked: res.count };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Account not found');
    const [solvedGroups, lessonsCompleted, bossesDefeated] = await Promise.all([
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED' }, distinct: ['problemId'], select: { problemId: true } }),
      this.prisma.progress.count({ where: { userId, status: 'COMPLETED' } }),
      this.prisma.bossCompletion.count({ where: { userId } }),
    ]);
    return {
      user: publicUser(user),
      stats: { problemsSolved: solvedGroups.length, lessonsCompleted, bossesDefeated },
    };
  }

  // ── e-mail verification ────────────────────────────────────────────────────────────────────────
  /** Creates a single-use verify token (hash stored) and tries to e-mail the link. Never throws, never logs the token. */
  private async sendVerification(user: { id: string; email: string; name: string }, ip?: string): Promise<'sent' | 'no_smtp' | 'failed'> {
    const raw = newToken();
    const now = new Date();
    await this.prisma.authToken.updateMany({ where: { userId: user.id, purpose: 'EMAIL_VERIFY', usedAt: null }, data: { usedAt: now } });
    await this.prisma.authToken.create({ data: { userId: user.id, purpose: 'EMAIL_VERIFY', tokenHash: sha256(raw), expiresAt: new Date(now.getTime() + VERIFY_TTL_MIN * 60000), ip: ip ?? null } });
    const cfg = smtpConfigFromEnv();
    const url = `${webBaseUrl()}/verify-email?token=${raw}`;
    if (!cfg) {
      await this.prisma.authToken.deleteMany({ where: { tokenHash: sha256(raw) } });
      return 'no_smtp';
    }
    try {
      const tpl = verifyEmailTemplate({ name: user.name, url, expiresMinutes: VERIFY_TTL_MIN });
      await sendMail(cfg, { to: user.email, ...tpl });
      return 'sent';
    } catch (e: any) {
      this.log.warn(`verification e-mail delivery failed for user ${user.id}: ${String(e?.message || e).slice(0, 120)}`);
      await this.prisma.authToken.deleteMany({ where: { tokenHash: sha256(raw) } }).catch(() => {});
      return 'failed';
    }
  }

  async requestVerification(userId: string, ip?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, emailVerified: true } });
    if (!user) throw new UnauthorizedException('Account not found');
    if (user.emailVerified) throw new BadRequestException({ code: 'EMAIL_ALREADY_VERIFIED', message: 'This email address is already verified.' });
    const hit = await this.rl.hit('verify-send', userId, AuthService.W15, 3);
    if (!hit.allowed) throw new HttpException({ code: 'TOO_MANY_REQUESTS', message: `Please wait ${Math.ceil(hit.retryAfter / 60)} minute(s) before requesting another verification email.`, retryAfter: hit.retryAfter }, HttpStatus.TOO_MANY_REQUESTS);
    const status = await this.sendVerification(user, ip);
    return {
      ok: true,
      sent: status === 'sent',
      message: status === 'sent' ? 'Verification email sent. Check your inbox.' : 'E-mail delivery is not available on this server yet. Ask the administrator to configure SMTP — your account still works while unverified.',
    };
  }

  async verifyEmail(tokenRaw: string, ip?: string) {
    const token = String(tokenRaw || '').trim();
    if (!/^[a-f0-9]{32,128}$/i.test(token)) throw new BadRequestException({ code: 'TOKEN_INVALID', message: 'This verification link is not valid.' });
    const row = await this.prisma.authToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (!row || row.purpose !== 'EMAIL_VERIFY') throw new BadRequestException({ code: 'TOKEN_INVALID', message: 'This verification link is not valid.' });
    if (row.usedAt) throw new BadRequestException({ code: 'TOKEN_USED', message: 'This verification link was already used. You can request a new one.' });
    if (row.expiresAt.getTime() < Date.now()) {
      await this.prisma.authToken.update({ where: { id: row.id }, data: { usedAt: new Date() } });
      throw new BadRequestException({ code: 'TOKEN_EXPIRED', message: 'This verification link has expired. Request a new one from your account.' });
    }
    const now = new Date();
    let ok = false;
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: now } });
      if (claimed.count !== 1) return;
      await tx.user.update({ where: { id: row.userId }, data: { emailVerified: true, emailVerifiedAt: now } });
      await tx.authToken.updateMany({ where: { userId: row.userId, purpose: 'EMAIL_VERIFY', usedAt: null }, data: { usedAt: now } });
      ok = true;
    });
    if (!ok) throw new BadRequestException({ code: 'TOKEN_USED', message: 'This verification link was already used. You can request a new one.' });
    this.log.log(`email verified for user ${row.userId}`);
    return { ok: true, emailVerified: true, verifiedAt: now };
  }

  // ── password reset ─────────────────────────────────────────────────────────────────────────────
  /** Always resolves to the same generic result, whatever happens internally. */
  async forgotPassword(emailRaw: string, ip?: string) {
    const email = String(emailRaw || '').trim().toLowerCase();
    if (!email) return;
    if (!(await this.rl.hit('forgot-ip', ip || 'unknown', AuthService.W15, 10)).allowed) return;
    if (!(await this.rl.hit('forgot-email', email, AuthService.W15, 3)).allowed) return;

    const user = await this.prisma.user.findUnique({ where: { email }, select: { id: true, email: true, name: true, suspended: true } });
    if (!user || user.suspended) return;

    const raw = newToken();
    const now = new Date();
    await this.prisma.authToken.updateMany({ where: { userId: user.id, purpose: 'PASSWORD_RESET', usedAt: null }, data: { usedAt: now } });
    await this.prisma.authToken.create({ data: { userId: user.id, purpose: 'PASSWORD_RESET', tokenHash: sha256(raw), expiresAt: new Date(now.getTime() + RESET_TTL_MIN * 60000), ip: ip ?? null } });

    const cfg = smtpConfigFromEnv();
    if (!cfg) {
      // cannot deliver without SMTP — do not leave an unusable token behind
      await this.prisma.authToken.deleteMany({ where: { tokenHash: sha256(raw) } });
      this.log.warn('password reset requested but SMTP is not configured — no e-mail sent');
      return;
    }
    try {
      const tpl = passwordResetTemplate({ name: user.name, url: `${webBaseUrl()}/reset-password?token=${raw}`, expiresMinutes: RESET_TTL_MIN });
      await sendMail(cfg, { to: user.email, ...tpl });
    } catch (e: any) {
      await this.prisma.authToken.deleteMany({ where: { tokenHash: sha256(raw) } }).catch(() => {});
      this.log.warn(`password reset e-mail delivery failed for user ${user.id}: ${String(e?.message || e).slice(0, 120)}`);
    }
  }

  async resetPassword(tokenRaw: string, password: string, ip?: string) {
    const resetHit = await this.rl.hit('reset-ip', ip || 'unknown', AuthService.W15, 20);
    if (!resetHit.allowed) throw new HttpException({ code: 'TOO_MANY_REQUESTS', message: `Too many reset attempts. Try again in ${Math.ceil(resetHit.retryAfter / 60)} minute(s).`, retryAfter: resetHit.retryAfter }, HttpStatus.TOO_MANY_REQUESTS);

    const token = String(tokenRaw || '').trim();
    if (!/^[a-f0-9]{32,128}$/i.test(token)) throw new BadRequestException({ code: 'TOKEN_INVALID', message: 'This reset link is not valid.' });
    const row = await this.prisma.authToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (!row || row.purpose !== 'PASSWORD_RESET') throw new BadRequestException({ code: 'TOKEN_INVALID', message: 'This reset link is not valid.' });
    if (row.usedAt) throw new BadRequestException({ code: 'TOKEN_USED', message: 'This reset link has already been used. Request a new one.' });
    if (row.expiresAt.getTime() < Date.now()) {
      await this.prisma.authToken.update({ where: { id: row.id }, data: { usedAt: new Date() } });
      throw new BadRequestException({ code: 'TOKEN_EXPIRED', message: 'This reset link has expired. Request a new one.' });
    }
    const user = await this.prisma.user.findUnique({ where: { id: row.userId }, select: { id: true, email: true, name: true, passwordHash: true, suspended: true } });
    if (!user || user.suspended) throw new BadRequestException({ code: 'TOKEN_INVALID', message: 'This reset link is not valid.' });
    if (weakPassword(password)) throw new BadRequestException({ code: 'PASSWORD_TOO_WEAK', message: 'That password is too common. Choose something unique.' });
    if (await bcrypt.compare(password, user.passwordHash)) throw new BadRequestException({ code: 'PASSWORD_REUSED', message: 'Choose a password you have not used before.' });

    const passwordHash = await bcrypt.hash(password, 11);
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: now } });
      if (claimed.count !== 1) throw new BadRequestException({ code: 'TOKEN_USED', message: 'This reset link has already been used. Request a new one.' });
      await tx.authToken.updateMany({ where: { userId: user.id, purpose: 'PASSWORD_RESET', usedAt: null }, data: { usedAt: now } });
      // bump tokenVersion → every JWT issued before this reset is rejected by the auth guard; also close session rows
      await tx.userSession.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: now, revokedReason: 'password_reset' } });
      await tx.user.update({ where: { id: user.id }, data: { passwordHash, tokenVersion: { increment: 1 } } });
    });

    // security notification (best effort, never blocks the reset)
    try {
      const cfg = smtpConfigFromEnv();
      if (cfg) {
        const tpl = securityNoticeTemplate({ name: user.name, event: 'Your DSA MONSTER password was reset', detail: 'Your password was changed using a single-use recovery link, and all other signed-in sessions were signed out.', when: now, resetUrl: `${webBaseUrl()}/forgot-password` });
        await sendMail(cfg, { to: user.email, ...tpl });
      }
    } catch (e: any) {
      this.log.warn(`security notice e-mail failed for user ${user.id}: ${String(e?.message || e).slice(0, 120)}`);
    }
    this.log.log(`password reset completed for user ${user.id}; sessions revoked`);
    return { ok: true, message: 'Password updated. Sign in with your new password.' };
  }
}
