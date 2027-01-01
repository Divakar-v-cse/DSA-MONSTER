import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IS_PUBLIC_KEY, ROLES_KEY } from './decorators';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);
    if (!token) throw new UnauthorizedException('Authentication required');

    try {
      const payload = await this.jwt.verifyAsync(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, username: true, name: true, role: true, suspended: true, tokenVersion: true },
      });
      if (!user) throw new UnauthorizedException('Account no longer exists');
      if (user.suspended) throw new ForbiddenException('This account has been suspended by the administrator.');
      // Revoked sessions: password reset bumps tokenVersion, so any JWT issued earlier stops working here.
      if ((payload.sv ?? 0) !== (user.tokenVersion ?? 0)) throw new UnauthorizedException('Session expired or invalid. Please sign in again.');
      // Session binding: every JWT carries a jti that must map to a live, non-revoked UserSession row.
      const jti = typeof payload.jti === 'string' ? payload.jti : '';
      if (!jti) throw new UnauthorizedException('Session expired or invalid. Please sign in again.');
      const session = await this.prisma.userSession.findUnique({ where: { jti }, select: { id: true, userId: true, revokedAt: true, expiresAt: true, lastSeenAt: true } });
      if (!session || session.userId !== user.id || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
        throw new UnauthorizedException('Session expired or invalid. Please sign in again.');
      }
      const staleBefore = new Date(Date.now() - 5 * 60 * 1000);
      if (session.lastSeenAt.getTime() < staleBefore.getTime()) {
        this.prisma.userSession.updateMany({ where: { id: session.id, lastSeenAt: { lt: staleBefore } }, data: { lastSeenAt: new Date() } }).catch(() => undefined);
      }
      const { tokenVersion: _tv, ...safeUser } = user as any;
      request.user = { ...safeUser, sessionId: jti };
      return true;
    } catch (e) {
      if (e instanceof ForbiddenException) throw e;
      throw new UnauthorizedException('Session expired or invalid. Please sign in again.');
    }
  }

  private extractToken(request: any): string | null {
    const header = request.headers?.authorization;
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice(7).trim();
    }
    return request.cookies?.dsa_token ?? null;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !required.includes(user.role)) {
      throw new ForbiddenException('You do not have permission to perform this action');
    }
    return true;
  }
}
