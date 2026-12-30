import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import * as argon2 from 'argon2';

/** Cookie names used ONLY by the admin portal. Never shared with the student `dsa_token`. */
export const ADMIN_COOKIE = 'dsa_admin_session';
export const ADMIN_CSRF_COOKIE = 'dsa_admin_csrf';

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
export const randomToken = () => randomBytes(32).toString('hex');

/** Constant-time comparison of two arbitrary strings (compared through their SHA-256 digests). */
export function safeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(sha256(a), 'hex');
  const y = Buffer.from(sha256(b), 'hex');
  return timingSafeEqual(x, y);
}

// OWASP-recommended Argon2id baseline (19 MiB, 2 iterations, 1 lane).
const ARGON_OPTIONS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export async function hashPin(pin: string): Promise<string> {
  return argon2.hash(pin, ARGON_OPTIONS);
}

export async function verifyPin(hash: string, pin: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, pin);
  } catch {
    return false;
  }
}

const WEAK_PINS = new Set([
  '12345678', '123456789', '1234567890', 'password', 'password1', 'password123', 'admin123', 'admin1234',
  'qwerty123', '11111111', '00000000', '87654321', 'letmein1', 'welcome1', 'monster1', 'dsamonster',
]);

/** Strength policy for the admin PIN / passphrase. Returns a list of problems (empty = acceptable). */
export function pinProblems(pin: unknown): string[] {
  const problems: string[] = [];
  if (typeof pin !== 'string') return ['PIN is required.'];
  if (pin.length < 8) problems.push('Use at least 8 characters.');
  if (pin.length > 128) problems.push('Use at most 128 characters.');
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pin)).length;
  if (classes < 2) problems.push('Mix at least two kinds of characters (lowercase, uppercase, digits, symbols).');
  if (/^(.)\1+$/.test(pin)) problems.push('Do not repeat a single character.');
  if (WEAK_PINS.has(pin.toLowerCase())) problems.push('This PIN is too common.');
  if (/^\d+$/.test(pin) && /(0123|1234|2345|3456|4567|5678|6789|9876|8765|5432|4321)/.test(pin)) problems.push('Avoid sequential digits.');
  return problems;
}

export const sessionTtlMs = () => Math.max(60_000, Number(process.env.ADMIN_SESSION_TTL_MS || 8 * 60 * 60 * 1000));
export const idleTtlMs = () => Math.max(30_000, Number(process.env.ADMIN_IDLE_MS || 30 * 60 * 1000));

export function cookieBase() {
  return { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' };
}

/** Sliding-window limiter kept in API memory (per key). Returns seconds to wait, or 0 when allowed. */
export class SlidingWindow {
  private hits = new Map<string, number[]>();
  constructor(private readonly windowMs: number, private readonly max: number) {}
  retryAfter(key: string): number {
    const now = Date.now();
    const list = (this.hits.get(key) || []).filter((t) => now - t < this.windowMs);
    this.hits.set(key, list);
    if (list.length >= this.max) return Math.ceil((this.windowMs - (now - list[0])) / 1000);
    return 0;
  }
  record(key: string) {
    const now = Date.now();
    const list = (this.hits.get(key) || []).filter((t) => now - t < this.windowMs);
    list.push(now);
    this.hits.set(key, list);
    if (this.hits.size > 5000) this.hits.clear();
  }
  reset(key: string) {
    this.hits.delete(key);
  }
}

export const clientIp = (req: any): string => String(req?.headers?.['x-forwarded-for'] || req?.ip || 'unknown').split(',')[0].trim();
