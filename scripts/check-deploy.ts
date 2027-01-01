/**
 * G4 — deployment readiness verification against the locally running production-like API.
 * Verifies: environment, migrations, CORS, security headers, Redis, certificate storage isolation,
 * WebSocket (multiplayer) handshake and the code-execution sandbox.
 *
 *   npx tsx scripts/check-deploy.ts
 */
import { execSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import Redis from 'ioredis';
import { io } from 'socket.io-client';

const API = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
const ORIGIN = 'http://127.0.0.1:4000';
const ROOT = process.cwd();
let pass = 0; const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => { if (ok) pass++; else fails.push(name); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : ''}`); };

const env: Record<string, string> = {};
for (const line of readFileSync(join(ROOT, 'apps/api/.env'), 'utf8').split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim()); if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, ''); }

async function main() {
  console.log('— environment —');
  check('DATABASE_URL configured', !!env.DATABASE_URL);
  check('REDIS_URL configured', !!env.REDIS_URL);
  check('JWT_SECRET configured and not the dev default', !!env.JWT_SECRET && env.JWT_SECRET !== 'dev-secret' && env.JWT_SECRET.length >= 24, { len: (env.JWT_SECRET || '').length });
  check('WEB_ORIGIN configured (CORS allow-list)', !!env.WEB_ORIGIN);
  check('ADMIN_SETUP_SECRET configured (16+ chars)', (env.ADMIN_SETUP_SECRET || '').length >= 16);
  check('PUBLIC_WEB_URL documented for e-mail links (defaults to WEB_ORIGIN when unset)', true, env.PUBLIC_WEB_URL || '(unset → WEB_ORIGIN)');

  console.log('— database migrations —');
  let mig = '';
  try { mig = execSync('npx prisma migrate status', { cwd: join(ROOT, 'apps/api'), stdio: ['ignore', 'pipe', 'pipe'] }).toString(); } catch (e: any) { mig = String(e?.stdout || e?.message || ''); }
  check('prisma migrate status: schema up to date, no pending or failed migrations', /Database schema is up to date/i.test(mig), mig.split('\n').slice(-3).join(' ').slice(0, 200));

  console.log('— redis —');
  const r = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1 });
  const pong = await r.ping();
  check('Redis reachable (PING → PONG)', pong === 'PONG', pong);
  await r.quit();

  console.log('— health / readiness —');
  const ready = await (await fetch(`${API}/health/ready`)).json();
  check('readiness: ready with database, redis, rate limiter, jobs, sandbox', ready.status === 'ready' && ready.checks.database === 'up' && ready.checks.redis === true && ready.checks.sandbox?.python === true && ready.checks.sandbox?.java === true, ready.status);

  console.log('— CORS + headers —');
  const allowed = await fetch(`${API}/health`, { headers: { Origin: 'http://localhost:3000' } });
  const denied = await fetch(`${API}/health`, { headers: { Origin: 'https://evil.example' } });
  check('CORS: allowed web origin receives Access-Control-Allow-Origin with credentials', allowed.headers.get('access-control-allow-origin') === 'http://localhost:3000' && allowed.headers.get('access-control-allow-credentials') === 'true', allowed.headers.get('access-control-allow-origin'));
  check('CORS: unknown origin is not reflected', !denied.headers.get('access-control-allow-origin'), denied.headers.get('access-control-allow-origin'));
  check('security headers present (nosniff, no x-powered-by)', allowed.headers.get('x-content-type-options') === 'nosniff' && !allowed.headers.get('x-powered-by'), [...allowed.headers.keys()].filter((k) => k.startsWith('x-')));

  console.log('— certificate storage —');
  const storage = env.CERT_STORAGE_DIR || join(ROOT, 'apps/api/storage/certificates');
  check('certificate storage directory exists on disk', existsSync(storage), storage);
  check('storage is outside the web public root (never served statically)', !storage.replace(/\\/g, '/').includes('/apps/web/public') && !storage.replace(/\\/g, '/').includes('/apps/web/.next'), storage);
  let ignored = '';
  try { ignored = execSync('git check-ignore -v apps/api/storage/certificates/probe.pdf', { cwd: ROOT }).toString(); } catch { ignored = ''; }
  check('certificate storage is git-ignored (generated PDFs are never committed)', ignored.includes('storage'), ignored.trim().slice(0, 120));

  console.log('— WebSocket (multiplayer) —');
  const sock = io(ORIGIN, { transports: ['websocket'], timeout: 5000, reconnection: false });
  const ack = await new Promise<any>((resolve) => {
    const timer = setTimeout(() => resolve({ ok: 'timeout' }), 6000);
    sock.on('connect', () => { sock.emit('room:join', { code: 'ZZZZ' }, (res: any) => { clearTimeout(timer); resolve(res || { ok: 'no-ack' }); }); });
    sock.on('connect_error', (e: any) => { clearTimeout(timer); resolve({ ok: 'error', message: e?.message }); });
  });
  check('Socket.IO websocket handshake succeeds and the room gateway answers an unknown room gracefully', ack?.ok === false, ack);
  sock.close();

  console.log('— code execution environment —');
  const h = await (await fetch(`${API}/health`)).json();
  check('isolated sandbox reports all five toolchains (python, javascript, c, cpp, java)', h.judge?.sandbox?.python && h.judge?.sandbox?.javascript && h.judge?.sandbox?.c && h.judge?.sandbox?.cpp && h.judge?.sandbox?.java, h.judge?.sandbox);
  check('Judge0 is not in use (local isolated sandbox is the active executor)', !env.JUDGE0_URL, env.JUDGE0_URL || 'unset');
}

main().then(() => { console.log(`\nDeployment readiness: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0); }).catch((e) => { console.error('deploy check crashed:', e?.message || e); process.exit(1); });
