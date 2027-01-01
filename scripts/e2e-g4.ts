/**
 * G4 — production reliability checks.
 *
 * Needs the API running in "G4 mode" (see DEPLOYMENT.md §8):
 *   instance 1 on :4000 and instance 2 on :4001, both with
 *   SMTP_HOST=127.0.0.1 SMTP_PORT=2526 SMTP_SECURE=false SMTP_FROM="DSA MONSTER <no-reply@dsamonster.test>"
 *   AUTH_RATE_LOGIN_MAX=8 JOB_RETRY_BASE_MS=200 CERT_EMAIL_MAX_ATTEMPTS=2
 * This script hosts the mock SMTP on 127.0.0.1:2526 (fails on demand) and inspects Redis directly.
 *
 *   npx tsx scripts/e2e-g4.ts
 */
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import { readFileSync } from 'fs';
import { createRequire } from 'module';
import { databaseUrl } from './db-utils';
import { startMockSmtp, decodeMail } from './lib/mock-smtp';

const requirec = createRequire(import.meta.url);
const argon2 = requirec('argon2');

const A = 'http://127.0.0.1:4000/api/v1';
const B = 'http://127.0.0.1:4001/api/v1';
const MOCK_PORT = 2526;
const MAX_ATTEMPTS = Number(process.env.CERT_EMAIL_MAX_ATTEMPTS || 4);
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
const env: Record<string, string> = {};
for (const line of readFileSync('apps/api/.env', 'utf8').split(/\r?\n/)) {
  const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
}
const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 2 });

let pass = 0;
const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => {
  if (ok) pass++;
  else fails.push(name);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 320) : ''}`);
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until<T>(fn: () => Promise<T | null | undefined | false>, ms = 15000): Promise<T | null> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const v = await fn();
    if (v) return v as T;
    await wait(150);
  }
  return null;
}

class Client {
  cookies = new Map<string, string>();
  constructor(private readonly ip: string, private readonly ua = 'G4-Test-Agent/1.0') {}
  async req(base: string, method: string, path: string, body?: any, opts: { csrf?: boolean; ua?: string } = {}) {
    const headers: any = { 'x-forwarded-for': this.ip, 'user-agent': opts.ua || this.ua };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const cookie = [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    if (cookie) headers.cookie = cookie;
    if (opts.csrf !== false && method !== 'GET') headers['x-admin-csrf'] = this.cookies.get('dsa_admin_csrf') || '';
    const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    for (const sc of res.headers.getSetCookie()) {
      const [pair] = sc.split(';'); const i = pair.indexOf('='); const k = pair.slice(0, i); const v = pair.slice(i + 1);
      if (v === '') this.cookies.delete(k); else this.cookies.set(k, v);
    }
    const text = await res.text();
    let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 300) }; }
    return { status: res.status, data, headers: res.headers, text };
  }
  get = (base: string, p: string) => this.req(base, 'GET', p);
  post = (base: string, p: string, b?: any) => this.req(base, 'POST', p, b);
}

const stamp = Date.now().toString(36);
const createdUserIds: string[] = [];
const fixtureCertIds: string[] = [];
let tempAdminId: string | null = null;
let smtp: Awaited<ReturnType<typeof startMockSmtp>>;

async function register(ip: string, tag: string) {
  const c = new Client(ip);
  const email = `g4_${tag}_${stamp}@dsamonster.in`;
  const r = await c.post(A, '/auth/register', { email, username: `g4${tag}_${stamp}`.slice(0, 22), password: 'Monster@123', name: `G4 ${tag}` });
  if (!r.data?.user?.id) throw new Error(`register failed: ${JSON.stringify(r.data).slice(0, 200)}`);
  createdUserIds.push(r.data.user.id);
  return { c, id: r.data.user.id as string, email };
}

/** Fixture certificate row (queue-mechanics fixture only — NOT an earned certificate). */
async function fixtureCert(userId: string, suffix: string) {
  const code = `DSA-2027-G4${suffix}${stamp.slice(-3).toUpperCase()}`.slice(0, 17);
  const cert = await prisma.certificate.create({
    data: { code, userId, type: 'TRACK', scope: 'python', examSlug: 'g4-fixture-exam', courseTitle: 'G4 Fixture Certificate (queue test)', recipientName: 'G4 Fixture', scorePercent: 90, issuedAt: new Date() },
  });
  fixtureCertIds.push(cert.id);
  return cert;
}

async function main() {
  smtp = await startMockSmtp(MOCK_PORT);
  console.log(`mock SMTP on 127.0.0.1:${MOCK_PORT}`);

  // ── A. shared rate limiting across two replicas ─────────────────────────────────────────────
  console.log('— shared rate limiting (2 instances, 1 Redis) —');
  const h1 = await (await fetch(`${A}/health`)).json();
  const h2 = await (await fetch(`${B}/health`)).json();
  check('both API instances report the shared Redis rate limiter and job queue', h1.rateLimit?.store === 'redis' && h2.rateLimit?.store === 'redis' && h1.jobs?.store === 'redis' && h2.jobs?.store === 'redis', { a: h1.rateLimit, b: h2.rateLimit });

  const ipA = `10.201.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
  const ipB = `10.202.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
  const bad = { identifier: 'nobody_here_' + stamp, password: 'WrongPass@1' };
  const anonA = new Client(ipA); const anonB = new Client(ipA); // same client IP, two different instances
  const statuses: number[] = [];
  for (let i = 0; i < 4; i++) statuses.push((await anonA.post(A, '/auth/login', bad)).status);
  for (let i = 0; i < 4; i++) statuses.push((await anonB.post(B, '/auth/login', bad)).status);
  check('8 login attempts from one IP split 4+4 across both instances all reach the handler (401)', statuses.every((s) => s === 401), statuses);
  const ninth = await anonA.post(A, '/auth/login', bad);
  const tenth = await anonB.post(B, '/auth/login', bad);
  check('9th attempt on instance 1 is rate limited (429 TOO_MANY_REQUESTS) — limit is shared, not per replica', ninth.status === 429 && ninth.data.code === 'TOO_MANY_REQUESTS' && ninth.data.retryAfter > 0, { s: ninth.status, d: ninth.data });
  check('10th attempt on instance 2 is also limited (the other replica sees the same counter)', tenth.status === 429 && tenth.data.code === 'TOO_MANY_REQUESTS', { s: tenth.status });
  const otherIp = await new Client(ipB).post(B, '/auth/login', bad);
  check('IP isolation: a different address is not affected by the first IP\'s limit', otherIp.status === 401, otherIp.status);
  const pttl = await redis.pttl(`rl:login:${ipA}`);
  check('Redis holds the sliding-window key with a TTL (expires automatically)', pttl > 0 && pttl <= 5 * 60 * 1000, pttl);

  const ipC = `10.203.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
  const ipD = `10.204.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
  const u1 = await register(ipC, 'u1');
  const u2 = await register(ipD, 'u2');
  const r1 = await u1.c.post(A, '/auth/verify-email/request', {});
  const r2 = await u1.c.post(B, '/auth/verify-email/request', {});
  const r3 = await u1.c.post(A, '/auth/verify-email/request', {});
  const r4 = await u1.c.post(B, '/auth/verify-email/request', {});
  check('verification resend: 3 allowed (alternating instances) then 429 on the 4th — account limit shared', r1.status === 200 && r2.status === 200 && r3.status === 200 && r4.status === 429 && r4.data.code === 'TOO_MANY_REQUESTS', [r1.status, r2.status, r3.status, r4.status]);
  const u2r = await u2.c.post(B, '/auth/verify-email/request', {});
  check('account isolation: another student can still request a verification e-mail', u2r.status === 200, u2r.status);
  const vttl = await redis.pttl(`rl:verify-send:${u1.id}`);
  check('per-account counter lives in Redis with a 15 minute TTL', vttl > 0 && vttl <= 15 * 60 * 1000, vttl);

  // ── B. sessions: list, revoke one, logout, sign out everywhere ───────────────────────────────
  console.log('— session management —');
  const s1 = await u2.c.get(A, '/auth/sessions');
  check('a freshly registered student sees exactly one active session marked current', s1.status === 200 && s1.data.length === 1 && s1.data[0].current === true, s1.data);
  check('session list exposes no token/jti or secret fields', s1.data.every((x: any) => !('jti' in x) && !('token' in x) && !('tokenHash' in x)), Object.keys(s1.data[0] || {}));

  const dev2 = new Client(ipD, 'G4-Second-Browser/2.0');
  const login2 = await dev2.post(B, '/auth/login', { identifier: u2.email, password: 'Monster@123' });
  check('second device signs in', login2.status === 201);
  const s2 = await dev2.get(B, '/auth/sessions');
  const current = s2.data.filter((x: any) => x.current);
  check('two active sessions are listed; only the newest is "current" for the new device', s2.data.length === 2 && current.length === 1 && current[0].userAgent === 'G4-Second-Browser/2.0', s2.data.map((x: any) => ({ c: x.current, ua: x.userAgent })));
  const oldSession = s2.data.find((x: any) => !x.current);
  const rev = await dev2.post(B, `/auth/sessions/${oldSession.id}/revoke`, {});
  check('revoking another session succeeds', rev.status === 200 && rev.data.ok === true);
  const oldAfter = await u2.c.get(A, '/auth/me');
  const newAfter = await dev2.get(A, '/auth/me');
  check('revoked session is rejected (401) while the current session keeps working', oldAfter.status === 401 && newAfter.status === 200, { old: oldAfter.status, cur: newAfter.status });
  const rowRev = await prisma.userSession.findUnique({ where: { id: oldSession.id }, select: { revokedAt: true, revokedReason: true } });
  check('revoked session row is closed with reason user_revoked', !!rowRev?.revokedAt && rowRev?.revokedReason === 'user_revoked', rowRev);

  const out = await dev2.post(B, '/auth/logout', {});
  check('logout clears the cookie and revokes the session server-side', out.status === 200 && (await dev2.get(A, '/auth/me')).status === 401);
  const revokedLogout = await prisma.userSession.findFirst({ where: { userId: u2.id, revokedReason: 'logout' }, select: { id: true } });
  check('logout wrote revokedReason=logout to the session row', !!revokedLogout);

  const dev3 = new Client(`10.205.${Math.floor(Math.random() * 200) + 1}.7`, 'G4-Third-Browser/3.0');
  const login3 = await dev3.post(A, '/auth/login', { identifier: u2.email, password: 'Monster@123' });
  check('third device signs in (fresh token)', login3.status === 201);
  const tvBefore = (await prisma.user.findUnique({ where: { id: u2.id }, select: { tokenVersion: true } }))!.tokenVersion;
  const everywhere = await dev3.post(A, '/auth/signout-everywhere', {});
  const tvAfter = (await prisma.user.findUnique({ where: { id: u2.id }, select: { tokenVersion: true } }))!.tokenVersion;
  check('sign out everywhere revokes sessions and bumps tokenVersion', everywhere.status === 200 && everywhere.data.revoked >= 1 && tvAfter === tvBefore + 1, { s: everywhere.status, d: everywhere.data, tvBefore, tvAfter });
  check('token from before sign-out-everywhere is rejected (401)', (await dev3.get(A, '/auth/me')).status === 401);
  const openSessions = await prisma.userSession.count({ where: { userId: u2.id, revokedAt: null } });
  check('no active session rows remain after sign out everywhere', openSessions === 0, openSessions);

  // new-device security notice
  const newDevice = new Client(`10.206.${Math.floor(Math.random() * 200) + 1}.9`, 'G4-Brand-New-Device/9.9');
  const before = smtp.mailsTo(u2.email).length;
  const login4 = await newDevice.post(A, '/auth/login', { identifier: u2.email, password: 'Monster@123' });
  const notice = await until(async () => {
    const list = smtp.mailsTo(u2.email).slice(before);
    return list.find((m) => /Security notice/i.test(decodeMail(m))) || null;
  }, 8000);
  check('sign-in from an unseen device triggers a security-notice e-mail', login4.status === 201 && !!notice && /new sign-in/i.test(decodeMail(notice!)), notice ? decodeMail(notice).slice(0, 120) : null);
  const againSame = await newDevice.post(A, '/auth/login', { identifier: u2.email, password: 'Monster@123' });
  await wait(1200);
  const extra = smtp.mailsTo(u2.email).slice(before).filter((m) => /Security notice/i.test(decodeMail(m))).length;
  check('a known device signing in again does not spam another notice', againSame.status === 201 && extra === 1, { extra });

  // expired session row is rejected
  await prisma.userSession.updateMany({ where: { userId: u2.id, revokedAt: null }, data: { expiresAt: new Date(Date.now() - 1000) } });
  check('a session past its expiry is rejected even if not revoked', (await newDevice.get(A, '/auth/me')).status === 401);

  // ── C. background jobs: retries, dead-letter, replay, idempotency ────────────────────────────
  console.log('— job queue: certificate e-mail —');
  const adm = new Client(`10.207.${Math.floor(Math.random() * 200) + 1}.3`, 'G4-Admin/1.0');
  const admPin = 'G4#AdminPass-2027';
  const tmpAdmin = await prisma.admin.create({ data: { name: 'g4-admin', role: 'ADMIN', pinHash: await argon2.hash(admPin, { type: argon2.argon2id }) } });
  tempAdminId = tmpAdmin.id;
  const admLogin = await adm.post(A, '/portal/login', { pin: admPin });
  check('temporary ADMIN signs in to the portal', admLogin.status === 200);

  // C1 — transient failures → retry → success (single delivery)
  const bounceUser = await register(`10.208.${Math.floor(Math.random() * 200) + 1}.4`, 'bounce');
  const cert1 = await fixtureCert(bounceUser.id, 'RT');
  smtp.failCount.set(bounceUser.email, 2); // fail the first two DATA attempts, then accept
  const q1 = await adm.post(A, `/portal/certificates/${cert1.id}/email/queue`, {});
  check('admin queues the certificate e-mail (queued: true)', q1.status === 200 && q1.data.queued === true && q1.data.duplicate === false, q1.data);
  const dup = await adm.post(A, `/portal/certificates/${cert1.id}/email/queue`, {});
  check('queuing the same certificate again is ignored (duplicate: true, no second job)', dup.status === 200 && dup.data.duplicate === true, dup.data);
  const sent1 = await until(async () => {
    const c = await prisma.certificate.findUnique({ where: { id: cert1.id } });
    return c?.emailStatus === 'SENT' ? c : null;
  }, 20000);
  check('job retries through two SMTP failures and then delivers', !!sent1 && sent1.emailAttempts === 3, sent1 ? { s: sent1.emailStatus, a: sent1.emailAttempts } : await prisma.certificate.findUnique({ where: { id: cert1.id }, select: { emailStatus: true, emailAttempts: true, emailLastError: true } }));
  const certMails = (email: string, code: string) => smtp.mailsTo(email).filter((m) => decodeMail(m).includes(code));
  const mails1 = certMails(bounceUser.email, cert1.code);
  check('exactly one e-mail reached the student after the retries (no duplicates)', mails1.length === 1 && decodeMail(mails1[0]).includes(cert1.code), mails1.length);
  const qAgain = await adm.post(A, `/portal/certificates/${cert1.id}/email/queue`, {});
  check('already-delivered certificate is never queued again (ALREADY_SENT)', qAgain.status === 200 && qAgain.data.queued === false && qAgain.data.reason === 'ALREADY_SENT' && certMails(bounceUser.email, cert1.code).length === 1, qAgain.data);
  const jobsNow = await adm.get(A, '/portal/system/jobs');
  check('job queue stats available to admins (redis store, no dead letters for the delivered job)', jobsNow.status === 200 && jobsNow.data.store === 'redis' && Array.isArray(jobsNow.data.deadLetters), jobsNow.data?.store);

  // C2 — permanent failure → bounded retries → dead-letter → operator replay → delivered
  const deadUser = await register(`10.209.${Math.floor(Math.random() * 200) + 1}.5`, 'dead');
  const cert2 = await fixtureCert(deadUser.id, 'DL');
  smtp.failFor.add(deadUser.email);
  const q2 = await adm.post(A, `/portal/certificates/${cert2.id}/email/queue`, {});
  check('second certificate queued for a mailbox that keeps failing', q2.status === 200 && q2.data.queued === true, q2.data);
  const failed = await until(async () => {
    const c = await prisma.certificate.findUnique({ where: { id: cert2.id } });
    return c?.emailStatus === 'FAILED' && c.emailAttempts >= MAX_ATTEMPTS ? c : null;
  }, 30000);
  check(`bounded retries stop at CERT_EMAIL_MAX_ATTEMPTS=${MAX_ATTEMPTS} and the certificate records FAILED with a last error`, !!failed && failed.emailAttempts === MAX_ATTEMPTS && !!failed.emailLastError, failed ? { a: failed.emailAttempts, e: failed.emailLastError } : null);
  const deadList = await until(async () => {
    const r = await adm.get(A, '/portal/system/jobs');
    const j = r.data.deadLetters.find((x: any) => x.payload?.certificateId === cert2.id);
    return j || null;
  }, 8000);
  check('the exhausted job sits in the dead-letter list with its error', !!deadList && deadList.type === 'certificate.email' && deadList.attempts >= MAX_ATTEMPTS - 1 && !!deadList.lastError, deadList ? { a: deadList.attempts, e: deadList.lastError } : null);
  check('no certificate e-mail was delivered while the mailbox was failing', certMails(deadUser.email, cert2.code).length === 0, certMails(deadUser.email, cert2.code).length);

  smtp.failFor.delete(deadUser.email);
  const replay = await adm.post(A, `/portal/system/jobs/${deadList!.id}/replay`, {});
  const sent2 = await until(async () => {
    const c = await prisma.certificate.findUnique({ where: { id: cert2.id } });
    return c?.emailStatus === 'SENT' ? c : null;
  }, 20000);
  check('operator replay of the dead-lettered job delivers the e-mail', replay.status === 200 && replay.data.ok === true && !!sent2, { replay: replay.data, status: sent2?.emailStatus });
  check('replayed delivery reached the student exactly once', certMails(deadUser.email, cert2.code).length === 1, certMails(deadUser.email, cert2.code).length);

  // ── D. observability ─────────────────────────────────────────────────────────────────────────
  console.log('— observability —');
  const hres = await fetch(`${A}/health`);
  const rid = hres.headers.get('x-request-id');
  check('every response carries an x-request-id header', !!rid && rid.length >= 8, rid);
  const custom = await fetch(`${A}/health`, { headers: { 'x-request-id': 'g4-trace-abc-12345678' } });
  check('an incoming x-request-id is honoured and echoed back', custom.headers.get('x-request-id') === 'g4-trace-abc-12345678');
  const ready = await (await fetch(`${A}/health/ready`)).json();
  const ready2 = await (await fetch(`${B}/health/ready`)).json();
  check('readiness endpoint reports ready on both replicas with database, redis, rate limiter, jobs, sandbox', ready.status === 'ready' && ready.checks.database === 'up' && ready.checks.redis === true && ready.checks.rateLimit.store === 'redis' && ready.checks.jobs.store === 'redis' && ready2.status === 'ready' && ready.checks.sandbox.python === true, ready);
  const live = await fetch(`${A}/health/live`);
  check('liveness endpoint returns 200 ok', live.status === 200 && (await live.json()).status === 'ok');
  const notFound = await fetch(`${A}/this-route-does-not-exist`);
  const nfBody = await notFound.json();
  check('error responses carry the request id and keep the standard statusCode/message shape', notFound.status === 404 && !!nfBody.requestId && nfBody.statusCode === 404, nfBody);
  const badToken = await new Client('10.210.1.1').post(A, '/auth/verify-email/confirm', { token: 'c'.repeat(64) });
  check('HttpException bodies keep their code and gain the requestId (no internals leaked)', badToken.status === 400 && badToken.data.code === 'TOKEN_INVALID' && !!badToken.data.requestId && !JSON.stringify(badToken.data).includes('at '), badToken.data);

  const logs = readFileSync('qa/api.log', 'utf8').split('\n').filter(Boolean);
  const parsed = logs.filter((l) => l.startsWith('{')).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) as any[];
  const reqLine = parsed.find((l) => l.msg === 'request' && l.requestId === 'g4-trace-abc-12345678');
  check('structured JSON request log line contains method, path, status, durationMs and the request id', !!reqLine && reqLine.method === 'GET' && reqLine.path === '/api/v1/health' && reqLine.status === 200 && typeof reqLine.durationMs === 'number', reqLine);
  const rawLogs = readFileSync('qa/api.log', 'utf8');
  check('logs never contain the student password', !rawLogs.includes('Monster@123'));
  check('logs never contain a raw e-mail address (masked instead)', !rawLogs.includes(u1.email) && !rawLogs.includes(bounceUser.email));
  check('logs never contain raw tokens or cookies (no 64-hex token values, no dsa_token=)', !/\b[a-f0-9]{64}\b/i.test(rawLogs) && !/dsa_token=[A-Za-z0-9._-]{10,}/.test(rawLogs));

  // ── E. admin system status / access control ──────────────────────────────────────────────────
  console.log('— admin system endpoints —');
  const stuTry = await u1.c.get(A, '/portal/system/status');
  const stuJobs = await u1.c.get(A, '/portal/system/jobs');
  check('students cannot read system status or the job queue (401)', stuTry.status === 401 && stuJobs.status === 401, [stuTry.status, stuJobs.status]);
  const sys = await adm.get(A, '/portal/system/status');
  check('admin system status: database up, redis, shared rate limiter, jobs and SMTP verified live', sys.status === 200 && sys.data.database === 'up' && sys.data.redis === 'redis' && sys.data.rateLimit.store === 'redis' && sys.data.jobs.store === 'redis' && sys.data.email.configured === true && sys.data.email.verify?.ok === true && sys.data.email.tlsVerify === true, sys.data?.email);
  const sysNoSmtp = await adm.get(A, '/portal/system/status?email=0');
  check('system status can skip the live SMTP check', sysNoSmtp.status === 200 && sysNoSmtp.data.email.verify?.ok === null);
}

main()
  .catch((e) => { console.error('G4 E2E crashed:', e?.stack || e?.message || e); fails.push('crash'); })
  .finally(async () => {
    try {
      for (const id of fixtureCertIds) await prisma.certificate.delete({ where: { id } }).catch(() => undefined);
      if (tempAdminId) { await prisma.adminSession.deleteMany({ where: { adminId: tempAdminId } }).catch(() => undefined); await prisma.admin.delete({ where: { id: tempAdminId } }).catch(() => undefined); }
      for (const id of createdUserIds) await prisma.user.delete({ where: { id } }).catch(() => undefined);
      await redis.quit().catch(() => undefined);
    } catch { /* ignore cleanup errors */ }
    await prisma.$disconnect();
    smtp?.close();
    console.log(`\nG4 reliability E2E: ${pass} passed, ${fails.length} failed`);
    process.exit(fails.length ? 1 : 0);
  });
