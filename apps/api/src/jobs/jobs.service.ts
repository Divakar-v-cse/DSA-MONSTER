import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { randomBytes } from 'crypto';

/**
 * Small Redis-backed job queue for asynchronous work (currently: certificate e-mail delivery).
 *
 *  - `jobs:ready`      list  — jobs waiting to run (BRPOP by whichever replica is free → no double processing)
 *  - `jobs:delayed`    zset  — jobs waiting for their retry backoff (score = run-at ms)
 *  - `jobs:processing` list  — in-flight jobs (moved back to ready on startup if a process died)
 *  - `jobs:dead`       list  — jobs that exhausted their attempts (kept for inspection / manual replay)
 *  - `jobs:data:{id}`  string JSON — job record (TTL 7 days)
 *  - `jobs:dedupe:{k}` string — idempotency key so the same work is never enqueued twice
 *
 * Handlers are registered by feature modules (`register(type, fn)`) and must be idempotent.
 * If Redis is unavailable `enqueue()` returns { queued: false } and callers fall back to inline work.
 */
export type JobOutcome = 'done' | 'retry' | 'dead';
export type JobHandler = (payload: any, job: { id: string; attempts: number }) => Promise<JobOutcome>;
export type JobRecord = { id: string; type: string; payload: any; attempts: number; maxAttempts: number; createdAt: number; lastError?: string; dedupeKey?: string };

const READY = 'jobs:ready';
const DELAYED = 'jobs:delayed';
const PROCESSING = 'jobs:processing';
const DEAD = 'jobs:dead';
const DATA = (id: string) => `jobs:data:${id}`;
const LOCK = (id: string) => `jobs:lock:${id}`;
const DEDUPE = (k: string) => `jobs:dedupe:${k}`;

@Injectable()
export class JobsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('Jobs');
  private client: Redis | null = null;
  private worker: Redis | null = null;
  private ready = false;
  private running = false;
  private loopPromise: Promise<void> | null = null;
  private readonly handlers = new Map<string, JobHandler>();

  constructor(private readonly config: ConfigService) {}

  private baseDelayMs(): number {
    return Math.max(50, Number(process.env.JOB_RETRY_BASE_MS || 15000));
  }

  register(type: string, handler: JobHandler) {
    this.handlers.set(type, handler);
  }

  async onModuleInit() {
    const url = this.config.get<string>('REDIS_URL');
    if (!url) {
      this.logger.warn('REDIS_URL not set — background jobs disabled (certificate e-mails fall back to inline delivery)');
      return;
    }
    const opts = {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (times: number) => Math.min(times * 250, 3000),
    } as any;
    this.client = new Redis(url, opts);
    this.worker = new Redis(url, opts);
    this.client.on('ready', () => { this.ready = true; this.logger.log('Redis job queue connected'); });
    this.client.on('error', () => { this.ready = false; });
    this.worker.on('error', () => { /* reconnect handled by ioredis */ });
    try {
      await Promise.all([this.client.connect(), this.worker.connect()]);
      this.ready = true;
    } catch {
      this.ready = false;
      this.logger.warn('Redis job queue not reachable at startup — jobs disabled until it returns');
    }
    this.running = true;
    this.loopPromise = this.loop();
  }

  async onModuleDestroy() {
    this.running = false;
    try { await this.loopPromise; } catch { /* ignore */ }
    for (const c of [this.worker, this.client]) {
      if (c) { try { await c.quit(); } catch { c.disconnect(); } }
    }
  }

  store(): 'redis' | 'disabled' {
    return this.ready && this.client ? 'redis' : 'disabled';
  }

  /** Enqueue a job. Returns queued=false when Redis is unavailable or the idempotency key already exists. */
  async enqueue(type: string, payload: any, opts: { idempotencyKey?: string; delayMs?: number; maxAttempts?: number } = {}): Promise<{ queued: boolean; id: string; duplicate?: boolean }> {
    const id = `${Date.now().toString(36)}-${randomBytes(5).toString('hex')}`;
    if (!this.ready || !this.client) return { queued: false, id };
    const maxAttempts = Math.max(1, opts.maxAttempts ?? Number(process.env.JOB_MAX_ATTEMPTS || 5));
    try {
      if (opts.idempotencyKey) {
        const fresh = await this.client.set(DEDUPE(opts.idempotencyKey), id, 'EX', 24 * 3600, 'NX');
        if (!fresh) return { queued: false, id, duplicate: true };
      }
      const rec: JobRecord = { id, type, payload, attempts: 0, maxAttempts, createdAt: Date.now(), dedupeKey: opts.idempotencyKey };
      await this.client.set(DATA(id), JSON.stringify(rec), 'EX', 7 * 24 * 3600);
      if (opts.delayMs && opts.delayMs > 0) await this.client.zadd(DELAYED, Date.now() + opts.delayMs, id);
      else await this.client.lpush(READY, id);
      return { queued: true, id };
    } catch {
      this.ready = false;
      return { queued: false, id };
    }
  }

  private async loop() {
    while (this.running) {
      try {
        await this.promoteDue();
        const popped = await this.worker!.brpop(READY, 1);
        if (popped && popped[1]) await this.process(popped[1]);
      } catch (e: any) {
        if (this.running) this.logger.warn(`job loop: ${String(e?.message || e).slice(0, 120)}`);
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  }

  /** Moves delayed jobs whose backoff elapsed into the ready list. */
  private async promoteDue() {
    if (!this.ready || !this.client) return;
    const due = await this.client.zrangebyscore(DELAYED, 0, Date.now(), 'LIMIT', 0, 25);
    for (const id of due) {
      const removed = await this.client.zrem(DELAYED, id);
      if (removed) await this.client.lpush(READY, id);
    }
  }

  private async process(id: string) {
    const c = this.client!;
    const raw = await c.get(DATA(id));
    if (!raw) return; // record expired or already finished
    const job = JSON.parse(raw) as JobRecord;
    const handler = this.handlers.get(job.type);
    if (!handler) {
      // handler not registered yet (module boot order) — come back shortly
      if (job.attempts < 10) { await c.zadd(DELAYED, Date.now() + 300, id); }
      else { await this.toDead(job, 'no handler registered'); }
      return;
    }
    // Per-job lock: only one replica processes a given job at a time.
    const lock = await c.set(LOCK(id), '1', 'PX', 60000, 'NX');
    if (!lock) { await c.zadd(DELAYED, Date.now() + 500, id); return; }

    await c.lrem(READY, 0, id);
    await c.lpush(PROCESSING, id);
    let outcome: JobOutcome = 'retry';
    let error: string | undefined;
    try {
      outcome = await handler(job.payload, { id, attempts: job.attempts });
    } catch (e: any) {
      error = String(e?.message || e).slice(0, 300);
      outcome = 'retry';
    } finally {
      await c.lrem(PROCESSING, 0, id).catch(() => undefined);
      await c.del(LOCK(id)).catch(() => undefined);
    }

    if (outcome === 'done') {
      await c.del(DATA(id));
      if (job.dedupeKey) await c.del(DEDUPE(job.dedupeKey)).catch(() => undefined);
      return;
    }
    if (outcome === 'dead') {
      await this.toDead(job, error || 'handler gave up');
      return;
    }
    // retry with exponential backoff
    job.attempts += 1;
    job.lastError = error;
    if (job.attempts >= job.maxAttempts) {
      await this.toDead(job, error || 'attempts exhausted');
      return;
    }
    const delay = Math.min(this.baseDelayMs() * Math.pow(2, job.attempts - 1), 10 * 60 * 1000);
    await c.set(DATA(id), JSON.stringify(job), 'EX', 7 * 24 * 3600);
    await c.zadd(DELAYED, Date.now() + delay, id);
    this.logger.warn(`job ${job.type}#${id} failed (attempt ${job.attempts}/${job.maxAttempts}) — retrying in ${Math.round(delay / 100) / 10}s`);
  }

  private async toDead(job: JobRecord, reason: string) {
    const c = this.client!;
    job.lastError = reason;
    // a dead job must not block a fresh enqueue of the same work (operators can also replay it directly)
    if (job.dedupeKey) await c.del(DEDUPE(job.dedupeKey)).catch(() => undefined);
    await c.set(DATA(job.id), JSON.stringify(job), 'EX', 7 * 24 * 3600);
    await c.lpush(DEAD, job.id);
    await c.ltrim(DEAD, 0, 499);
    this.logger.error(`job ${job.type}#${job.id} moved to dead-letter: ${reason}`);
  }

  async stats(): Promise<{ store: string; ready: number; delayed: number; processing: number; dead: number }> {
    if (!this.ready || !this.client) return { store: 'disabled', ready: 0, delayed: 0, processing: 0, dead: 0 };
    try {
      const [ready, delayed, processing, dead] = await Promise.all([
        this.client.llen(READY), this.client.zcard(DELAYED), this.client.llen(PROCESSING), this.client.llen(DEAD),
      ]);
      return { store: 'redis', ready, delayed, processing, dead };
    } catch {
      return { store: 'disabled', ready: 0, delayed: 0, processing: 0, dead: 0 };
    }
  }

  async deadLetters(limit = 50): Promise<JobRecord[]> {
    if (!this.ready || !this.client) return [];
    const ids = await this.client.lrange(DEAD, 0, Math.max(0, limit - 1));
    const out: JobRecord[] = [];
    for (const id of ids) {
      const raw = await this.client.get(DATA(id));
      if (raw) out.push(JSON.parse(raw));
    }
    return out;
  }

  async get(id: string): Promise<JobRecord | null> {
    if (!this.ready || !this.client) return null;
    const raw = await this.client.get(DATA(id));
    return raw ? (JSON.parse(raw) as JobRecord) : null;
  }

  /** Replays a dead-lettered job (attempts reset). Returns false when the id is unknown. */
  async replayDead(id: string): Promise<boolean> {
    if (!this.ready || !this.client) return false;
    const raw = await this.client.get(DATA(id));
    if (!raw) return false;
    const job = JSON.parse(raw) as JobRecord;
    job.attempts = 0;
    job.lastError = undefined;
    await this.client.set(DATA(id), JSON.stringify(job), 'EX', 7 * 24 * 3600);
    await this.client.lrem(DEAD, 0, id);
    await this.client.lpush(READY, id);
    return true;
  }
}
