import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ADMIN_COOKIE, ADMIN_CSRF_COOKIE, idleTtlMs, safeEqual, sha256 } from './portal.util';

export type PortalAdmin = { id: string; name: string; role: string; active: boolean };
export type PortalSession = { id: string; adminId: string; csrfToken: string; expiresAt: Date };

const unauthorized = (code: string, message: string) => new UnauthorizedException({ code, message });

/**
 * Backend authorization for every /portal endpoint that is not public.
 *
 * A valid admin session cookie (random 256-bit token, stored only as a SHA-256 hash) is required.
 * Student JWTs are never accepted here — the student guard and this guard read different cookies and
 * different tables. Mutating requests additionally need the double-submit CSRF header.
 */
@Injectable()
export class AdminSessionGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = req.cookies?.[ADMIN_COOKIE];
    if (!token || typeof token !== 'string') throw unauthorized('ADMIN_AUTH_REQUIRED', 'Admin authentication required.');

    const session = await this.prisma.adminSession.findUnique({ where: { tokenHash: sha256(token) }, include: { admin: true } });
    const now = new Date();
    if (!session || session.revokedAt || !session.admin || !session.admin.active) {
      throw unauthorized('ADMIN_SESSION_INVALID', 'Admin session is not valid. Sign in again.');
    }
    if (session.expiresAt <= now) {
      await this.prisma.adminSession.update({ where: { id: session.id }, data: { revokedAt: now } }).catch(() => undefined);
      throw unauthorized('ADMIN_SESSION_EXPIRED', 'Admin session expired. Sign in again.');
    }
    if (now.getTime() - session.lastSeenAt.getTime() > idleTtlMs()) {
      await this.prisma.adminSession.update({ where: { id: session.id }, data: { revokedAt: now } }).catch(() => undefined);
      throw unauthorized('ADMIN_SESSION_EXPIRED', 'Admin session expired after inactivity. Sign in again.');
    }

    const method = String(req.method || 'GET').toUpperCase();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      const header = req.headers['x-admin-csrf'];
      const cookie = req.cookies?.[ADMIN_CSRF_COOKIE];
      if (typeof header !== 'string' || typeof cookie !== 'string' || !header || !cookie || !safeEqual(header, cookie) || !safeEqual(header, session.csrfToken)) {
        throw new ForbiddenException({ code: 'ADMIN_CSRF_INVALID', message: 'Security token missing or invalid. Refresh the portal and try again.' });
      }
    }

    if (now.getTime() - session.lastSeenAt.getTime() > 30_000) {
      await this.prisma.adminSession.update({ where: { id: session.id }, data: { lastSeenAt: now } }).catch(() => undefined);
    }

    req.admin = { id: session.admin.id, name: session.admin.name, role: session.admin.role, active: session.admin.active } satisfies PortalAdmin;
    req.adminSession = { id: session.id, adminId: session.adminId, csrfToken: session.csrfToken, expiresAt: session.expiresAt } satisfies PortalSession;
    return true;
  }
}

export function assertOwner(admin: PortalAdmin | undefined) {
  if (!admin || admin.role !== 'OWNER') {
    throw new ForbiddenException({ code: 'OWNER_ONLY', message: 'Only the owner can perform this action.' });
  }
}
