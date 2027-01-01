/**
 * G4 — Redis outage behaviour: when Redis stops, the API must stay up on its documented fallbacks
 * (per-process rate limiting, jobs disabled) and must NOT fail open; when Redis returns it must
 * reconnect and resume the shared limiter without a restart.
 *
 * Requires: API on :4000 (any mode), Docker with the `dsa-redis` container, mock SMTP on 2526 optional.
 *   npx tsx scripts/e2e-redis-fallback.ts
 */
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { databaseUrl } from './db-utils';
import { startMockSmtp } from './lib/mock-smtp';

const API = 'http://127.0.0.1:4000/api/v1';
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
let pass = 0; const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => { if (ok) pass++; else fails.push(name); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : ''}`); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until<T>(fn: () => Promise<T | null | undefined | false>, ms = 30000): Promise<T | null> { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn().catch(() => null); if (v) return v as T; await wait(400); } return null; }
const docker = (cmd: string) => { try { return execSync(`docker ${cmd}`, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim(); } catch (e: any) { return String(e?.stderr || e?.message || e); } };
const health = async (base = API) => (await (await fetch(`${base}/health`)).json()) as any;
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`;
const stamp = Date.now().toString(36);
let userId = '';
let smtp: any;

async function main() {
  smtp = await startMockSmtp(2526);
  const before = await health();
  check('baseline: API uses the shared Redis rate limiter and job queue', before.rateLimit.store === 'redis' && before.jobs.store === 'redis', { rl: before.rateLimit, jobs: before.jobs });

  console.log('— stopping dsa-redis —');
  docker('stop dsa-redis');
  const degraded = await until(async () => { const h = await health(); return h.rateLimit?.store === 'memory' && h.jobs?.store === 'disabled' ? h : null; }, 25000);
  check('API detects the outage and degrades to per-process rate limiting (jobs disabled) without crashing', !!degraded, await health());
  const ready = await (await fetch(`${API}/health/ready`)).json();
  check('readiness reports degraded (still serving) rather than not_ready while the database is up', ready.status === 'degraded' && ready.checks.database === 'up' && ready.checks.redis === false, ready);

  console.log('— API still works on fallbacks —');
  const email = `fallback_${stamp}@dsamonster.in`;
  const reg = await fetch(`${API}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': RUN_IP, 'user-agent': 'G4-Fallback/1.0' }, body: JSON.stringify({ email, username: `fallback_${stamp}`.slice(0, 20), password: 'Monster@123', name: 'Fallback User' }) });
  const regBody: any = await reg.json();
  userId = regBody?.user?.id || '';
  check('students can still register while Redis is down (database path unaffected)', reg.status === 201 && !!userId, { s: reg.status, b: regBody?.message });
  const login = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': RUN_IP, 'user-agent': 'G4-Fallback/1.0' }, body: JSON.stringify({ identifier: email, password: 'Monster@123' }) });
  check('students can still sign in while Redis is down', login.status === 201, login.status);

  // The fallback limiter must still enforce limits (never fail open). Login limit is env-tunable; with the
  // default 120 this would need 120 requests — acceptable for a one-off resilience check.
  const max = Math.max(5, Number(process.env.AUTH_RATE_LOGIN_MAX || 120));
  const codes: number[] = [];
  const RL_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // fresh bucket: RUN_IP already spent one login attempt
  for (let i = 0; i < max + 2; i++) {
    const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': RL_IP }, body: JSON.stringify({ identifier: 'nobody_fallback', password: 'Wrong@123' }) });
    codes.push(r.status);
  }
  check(`in-memory fallback still rate limits (first ${max} attempts handled, next ones 429)`, codes.slice(0, max).every((c) => c === 401) && codes.slice(max).every((c) => c === 429), { max, tail: codes.slice(-3) });

  // Keep Redis down longer than the old 5-retry budget (~4.5s) so the cache client's reconnect is really tested.
  console.log('— holding the outage (12s) —');
  await wait(12000);

  console.log('— starting dsa-redis again —');
  docker('start dsa-redis');
  const back = await until(async () => { const h = await health(); return h.rateLimit?.store === 'redis' && h.jobs?.store === 'redis' ? h : null; }, 40000);
  check('API reconnects to Redis automatically and resumes the shared limiter and job queue', !!back, await health());
  const ready2 = await (await fetch(`${API}/health/ready`)).json();
  check('readiness returns to "ready"', ready2.status === 'ready' && ready2.checks.redis === true, ready2.status);
}

main()
  .catch((e) => { console.error('fallback check crashed:', e?.stack || e?.message || e); fails.push('crash'); })
  .finally(async () => {
    try { docker('start dsa-redis'); } catch { /* ignore */ }
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
    await prisma.$disconnect();
    smtp?.close();
    console.log(`\nRedis fallback checks: ${pass} passed, ${fails.length} failed`);
    process.exit(fails.length ? 1 : 0);
  });
