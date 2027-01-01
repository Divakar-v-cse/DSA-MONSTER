import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { SlidingWindow } from '../portal/portal.util';

/**
 * Per-IP sliding-window rate limit for the public student auth endpoints (login / register).
 * Complements the per-account admin lockout and is the first line of defence against credential stuffing.
 * Limits are env-tunable so automated test suites can raise them when needed.
 */
@Injectable()
export class AuthThrottleGuard implements CanActivate {
  private readonly login = new SlidingWindow(
    5 * 60 * 1000,
    Math.max(5, Number(process.env.AUTH_RATE_LOGIN_MAX || 120)),
  );
  private readonly register = new SlidingWindow(
    10 * 60 * 1000,
    Math.max(5, Number(process.env.AUTH_RATE_REGISTER_MAX || 80)),
  );

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const ip = String(req.headers?.['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
    const path = String(req.path || req.route?.path || '');
    const isRegister = path.includes('register');
    const bucket = isRegister ? this.register : this.login;
    const key = `${isRegister ? 'register' : 'login'}:${ip}`;
    const retry = bucket.retryAfter(key);
    if (retry > 0) {
      throw new HttpException(
        {
          code: 'TOO_MANY_REQUESTS',
          message: `Too many attempts from this address. Try again in ${Math.ceil(retry / 60)} minute(s).`,
          retryAfter: retry,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    bucket.record(key);
    return true;
  }
}
