import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { randomBytes } from 'crypto';

/**
 * Shared sliding-window rate limiter.
 *
 * Primary store: Redis (one sorted-set per key, atomic Lua script) so every API replica enforces the
 * same counters — a client cannot get extra attempts by hitting another instance.
 * Safety: if Redis is unreachable the limiter degrades to an in-process window (never fails open
 * silently — `store()` and /health report `memory`), and it reconnects automatically.
 */
const LUA_SLIDING = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local max = tonumber(ARGV[3])
local member = ARGV[4]
redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)
if count >= max then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  local retry = 0
  if oldest[2] then retry = tonumber(oldest[2]) + window - now end
  if retry < 0 then retry = 0 end
  return {0, retry}
end
redis.call('ZADD', key, now, member)
redis.call('PEXPIRE', key, window)
return {1, 0}
`;

export type RateHit = { allowed: boolean; retryAfter: number; store: 'redis' | 'memory' };

@Injectable()
export class RateLimitService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('RateLimit');
  private client: Redis | null = null;
  private ready = false;
  private readonly memory = new Map<string, number[]>();
  private lastWarn = 0;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const url = this.config.get<string>('REDIS_URL');
    if (!url) {
      this.logger.warn('REDIS_URL not set — rate limiting uses per-process memory (not shared across replicas)');
      return;
    }
    this.client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (times) => Math.min(times * 250, 3000),
    });
    this.client.defineCommand('rlSliding', { numberOfKeys: 1, lua: LUA_SLIDING });
    this.client.on('ready', () => {
      this.ready = true;
      this.logger.log('Redis rate limiter connected (shared across replicas)');
    });
    this.client.on('error', () => {
      if (this.ready || Date.now() - this.lastWarn > 30_000) {
        this.lastWarn = Date.now();
        this.logger.warn('Redis rate limiter unavailable — falling back to per-process memory');
      }
      this.ready = false;
    });
    this.client.connect().catch(() => {
      this.ready = false;
      this.logger.warn('Redis rate limiter not reachable at startup — using per-process memory until it returns');
    });
  }

  async onModuleDestroy() {
    if (this.client) {
      try { await this.client.quit(); } catch { this.client.disconnect(); }
    }
  }

  /** 'redis' when the shared store is in use, 'memory' while degraded. */
  store(): 'redis' | 'memory' {
    return this.ready && this.client ? 'redis' : 'memory';
  }

  private memHit(fullKey: string, windowMs: number, max: number): RateHit {
    const now = Date.now();
    const list = (this.memory.get(fullKey) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) {
      this.memory.set(fullKey, list);
      return { allowed: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000)), store: 'memory' };
    }
    list.push(now);
    this.memory.set(fullKey, list);
    if (this.memory.size > 5000) {
      for (const [k, v] of this.memory) if (!v.length || now - v[v.length - 1] > 30 * 60 * 1000) this.memory.delete(k);
    }
    return { allowed: true, retryAfter: 0, store: 'memory' };
  }

  /**
   * Consume one attempt for (name, key). Returns allowed=false + retryAfter (seconds) when the window is full.
   * Never throws: any Redis problem falls back to the in-process window.
   */
  async hit(name: string, key: string, windowMs: number, max: number): Promise<RateHit> {
    const fullKey = `rl:${name}:${key}`;
    if (this.ready && this.client) {
      try {
        const res = (await (this.client as any).rlSliding(fullKey, Date.now(), windowMs, max, `${Date.now()}-${randomBytes(6).toString('hex')}`)) as [number, number];
        const allowed = Number(res?.[0]) === 1;
        return { allowed, retryAfter: allowed ? 0 : Math.max(1, Math.ceil(Number(res?.[1] || 0) / 1000)), store: 'redis' };
      } catch {
        this.ready = false;
        this.logger.warn('Redis rate limiter call failed — using per-process memory');
      }
    }
    return this.memHit(fullKey, windowMs, max);
  }

  /** Clears a counter (e.g. after a successful admin login, same as the old in-memory reset). */
  async reset(name: string, key: string): Promise<void> {
    const fullKey = `rl:${name}:${key}`;
    this.memory.delete(fullKey);
    if (this.ready && this.client) {
      try { await this.client.del(fullKey); } catch { this.ready = false; }
    }
  }
}
