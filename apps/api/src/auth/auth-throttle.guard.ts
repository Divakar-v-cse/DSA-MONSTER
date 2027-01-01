import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { RateLimitService } from '../ratelimit/ratelimit.service';

/**
 * Per-IP sliding-window rate limit for the public student auth endpoints (login / register).
 * Backed by the shared Redis limiter (see RateLimitService) so the limit holds across API replicas;
 * falls back to per-process memory only while Redis is unreachable.
 */
@Injectable()
export class AuthThrottleGuard implements CanActivate {
  constructor(private readonly limiter: RateLimitService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const ip = String(req.headers?.['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
    const path = String(req.path || req.route?.path || '');
    const isRegister = path.includes('register');
    const windowMs = isRegister ? 10 * 60 * 1000 : 5 * 60 * 1000;
    const max = isRegister
      ? Math.max(5, Number(process.env.AUTH_RATE_REGISTER_MAX || 80))
      : Math.max(5, Number(process.env.AUTH_RATE_LOGIN_MAX || 120));
    const res = await this.limiter.hit(isRegister ? 'register' : 'login', ip, windowMs, max);
    if (!res.allowed) {
      throw new HttpException(
        {
          code: 'TOO_MANY_REQUESTS',
          message: `Too many attempts from this address. Try again in ${Math.ceil(res.retryAfter / 60)} minute(s).`,
          retryAfter: res.retryAfter,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
