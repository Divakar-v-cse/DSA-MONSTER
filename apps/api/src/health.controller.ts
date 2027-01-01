import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';
import { JudgeService } from './judge/judge.service';
import { Public } from './common/decorators';
import { RateLimitService } from './ratelimit/ratelimit.service';
import { JobsService } from './jobs/jobs.service';
import { smtpConfigFromEnv } from './mail/mailer';

@Controller()
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly judge: JudgeService,
    private readonly rateLimit: RateLimitService,
    private readonly jobs: JobsService,
  ) {}

  private async pingDatabase(): Promise<'up' | 'down'> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return 'up';
    } catch {
      return 'down';
    }
  }

  /** Liveness + summary (kept backward compatible with existing clients and tests). */
  @Public()
  @Get('health')
  async health() {
    const database = await this.pingDatabase();
    const smtp = smtpConfigFromEnv();
    return {
      status: database === 'up' ? 'ok' : 'degraded',
      service: 'dsa-monster-api',
      version: '1.0.0',
      database,
      cache: this.redis.status(),
      rateLimit: { store: this.rateLimit.store() },
      jobs: { store: this.jobs.store() },
      email: { configured: !!smtp, host: smtp ? smtp.host : null },
      judge: { sandbox: this.judge.sandboxAvailability() },
      uptimeSec: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      time: new Date().toISOString(),
    };
  }

  /** Liveness probe: the process is up and serving. */
  @Public()
  @Get('health/live')
  live() {
    return { status: 'ok', time: new Date().toISOString() };
  }

  /**
   * Readiness probe: 200 when the API can serve traffic (database reachable); 503 otherwise.
   * `status` is "ready" when every shared dependency is healthy, "degraded" when the API still works
   * through its documented fallbacks (e.g. Redis down → per-process rate limits / inline e-mail).
   */
  @Public()
  @Get('health/ready')
  async ready(@Res({ passthrough: true }) res: Response) {
    const database = await this.pingDatabase();
    const cache = this.redis.status();
    const rateLimit = this.rateLimit.store();
    const jobs = this.jobs.store();
    const smtp = smtpConfigFromEnv();
    const sandbox = this.judge.sandboxAvailability();
    const ready = database === 'up';
    const degraded = cache !== 'redis' || rateLimit !== 'redis' || jobs !== 'redis';
    res.status(ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE);
    return {
      status: !ready ? 'not_ready' : degraded ? 'degraded' : 'ready',
      checks: {
        database,
        redis: cache === 'redis',
        rateLimit: { store: rateLimit },
        jobs: { store: jobs },
        email: { configured: !!smtp },
        sandbox,
      },
      time: new Date().toISOString(),
    };
  }
}
