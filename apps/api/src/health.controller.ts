import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';
import { JudgeService } from './judge/judge.service';
import { Public } from './common/decorators';

@Controller()
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly judge: JudgeService,
  ) {}

  @Public()
  @Get('health')
  async health() {
    let database = 'down';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'up';
    } catch {
      database = 'down';
    }
    return {
      status: database === 'up' ? 'ok' : 'degraded',
      service: 'dsa-monster-api',
      version: '1.0.0',
      database,
      cache: this.redis.status(),
      judge: { sandbox: this.judge.sandboxAvailability() },
      uptimeSec: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      time: new Date().toISOString(),
    };
  }
}
