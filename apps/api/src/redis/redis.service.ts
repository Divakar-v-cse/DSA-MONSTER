import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

type MemoryEntry = { value: string; expiresAt: number };

/**
 * Redis cache with a graceful in-memory fallback so local development never
 * blocks on the cache. Redis is still the primary store when reachable.
 */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private ready = false;
  private readonly memory = new Map<string, MemoryEntry>();

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const url = this.config.get<string>('REDIS_URL');
    if (!url) return;
    this.client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      // Never give up: a Redis outage longer than a few seconds used to exhaust this strategy and the
      // cache client stayed disconnected forever (readiness stuck on "degraded"). Backoff is capped at 3s.
      retryStrategy: (times) => Math.min(times * 250, 3000),
    });
    this.client.on('ready', () => {
      this.ready = true;
      this.logger.log('Redis cache connected');
    });
    this.client.on('error', () => {
      if (this.ready) this.logger.warn('Redis connection lost — using in-memory cache');
      this.ready = false;
    });
    try {
      await this.client.connect();
    } catch {
      this.ready = false;
      this.logger.warn('Redis unavailable at startup — using in-memory cache');
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      try {
        await this.client.quit();
      } catch {
        this.client.disconnect();
      }
    }
  }

  status(): 'redis' | 'memory' {
    return this.ready ? 'redis' : 'memory';
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.ready && this.client) {
      try {
        const raw = await this.client.get(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        this.ready = false;
      }
    }
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.memory.delete(key);
      return null;
    }
    return JSON.parse(entry.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = 30): Promise<void> {
    const raw = JSON.stringify(value);
    if (this.ready && this.client) {
      try {
        await this.client.set(key, raw, 'EX', ttlSeconds);
        return;
      } catch {
        this.ready = false;
      }
    }
    this.memory.set(key, { value: raw, expiresAt: Date.now() + ttlSeconds * 1000 });
    if (this.memory.size > 500) {
      const now = Date.now();
      for (const [k, v] of this.memory) if (v.expiresAt < now) this.memory.delete(k);
    }
  }

  async del(key: string): Promise<void> {
    if (this.ready && this.client) {
      try {
        await this.client.del(key);
        return;
      } catch {
        this.ready = false;
      }
    }
    this.memory.delete(key);
  }
}
