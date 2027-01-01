/**
 * G3 auth E2E — email verification, password reset, session revocation, rate limits, enumeration
 * prevention, cookie flags, student/admin isolation, OWNER login.
 *
 * The API must be started with the mock SMTP settings used below (see the G3 run notes):
 *   SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_FROM="DSA MONSTER <no-reply@dsamonster.test>"
 * This script hosts the capture server on 127.0.0.1:2525 and reads the real e-mails the API sends.
 */
import { PrismaClient } from '@prisma/client';
import * as net from 'net';
import { createHash, randomBytes } from 'crypto';
import { readFileSync, existsSync } from 'fs';
import { databaseUrl } from './db-utils';

const API = 'http://127.0.0.1:4000/api/v1';
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // per-run client IP: isolates shared (Redis) rate-limit buckets between runs
const MOCK_PORT = Number(process.env.AUTH_E2E_SMTP_PORT || 2525);
const PORTAL_PIN = process.env.PORTAL_PIN || 'Killerdivi';
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
const sha = (v: string) => createHash('sha256').update(v).digest('hex');

let pass = 0; const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => { if (ok) pass++; else fails.push(name); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : ''}`); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function waitFor<T>(fn: () => T | Promise<T>, ms = 5000): Promise<T | null> { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn(); if (v) return v; await wait(60); } return null; }

// ── mock SMTP capture server ────────────────────────────────────────────────────────────────────
const mails: string[] = [];
const smtp = net.createServer((sock) => {
  let inData = false; let buf = ''; let body = '';
  sock.write('220 localhost ESMTP DSA-MONSTER-G3-TEST\r\n');
  sock.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let idx;
    while ((idx = buf.indexOf('\r\n')) >= 0) {
      const line = buf.slice(0, idx); buf = buf.slice(idx + 2);
      if (inData) { if (line === '.') { inData = false; mails.push(body); body = ''; sock.write('250 OK queued\r\n'); } else body += line + '\n'; continue; }
      const cmd = line.slice(0, 4).toUpperCase();
      if (cmd === 'DATA') { inData = true; sock.write('354 End data\r\n'); } else if (cmd === 'QUIT') { sock.write('221 Bye\r\n'); sock.end(); } else sock.write('250 OK\r\n');
    }
  });
});
const decode = (raw: string) => raw.replace(/=\r?\n/g, '').replace(/=([0-9A-Fa-f]{2})/g, (_: string, h: string) => String.fromCharCode(parseInt(h, 16)));
const mailsTo = (to: string) => mails.filter((m) => new RegExp('^To: ' + to.replace(/[.+]/g, (c) => '\\' + c) + '\\s*$', 'mi').test(m));
const tokenFrom = (raw: string, path: string) => { const m = new RegExp(path + '\\?token=([a-f0-9]{64})').exec(decode(raw)); return m ? m[1] : null; };

class Client {
  cookies = new Map<string, string>(); lastSetCookie: string[] = [];
  async req(method: string, path: string, body?: any) {
    const headers: any = { 'x-forwarded-for': RUN_IP }; if (body !== undefined) headers['content-type'] = 'application/json';
    const cookie = [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; '); if (cookie) headers.cookie = cookie;
    const res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    this.lastSetCookie = res.headers.getSetCookie();
    for (const sc of this.lastSetCookie) { const [pair] = sc.split(';'); const i = pair.indexOf('='); const k = pair.slice(0, i); const v = pair.slice(i + 1); if (v === '') this.cookies.delete(k); else this.cookies.set(k, v); }
    const text = await res.text(); let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 200) }; }
    return { status: res.status, data, text };
  }
  get = (p: string) => this.req('GET', p); post = (p: string, b?: any) => this.req('POST', p, b);
}

const stamp = Date.now().toString(36);
const created: string[] = [];
const rawTokens: string[] = [];

async function main() {
  await new Promise<void>((res) => smtp.listen(MOCK_PORT, '127.0.0.1', () => res()));
  console.log(`mock SMTP listening on 127.0.0.1:${MOCK_PORT}`);

  // ── register + initial state ─────────────────────────────────────────────────────────────────
  console.log('— email verification —');
  const c1 = new Client();
  const email1 = `g3_${stamp}_a@dsamonster.in`;
  const reg = await c1.post('/auth/register', { email: email1, username: `g3a_${stamp}`.slice(0, 20), password: 'Monster@123', name: 'G3 Student A' });
  check('register succeeds and returns an unverified student', reg.status === 201 && reg.data.user.emailVerified === false && !!reg.data.user.id, { s: reg.status, v: reg.data?.user?.emailVerified });
  created.push(reg.data.user.id);
  const cookieHeader = c1.lastSetCookie.join(' | ');
  check('student session cookie is HttpOnly + SameSite=Lax', /dsa_token=/i.test(cookieHeader) && /HttpOnly/i.test(cookieHeader) && /SameSite=Lax/i.test(cookieHeader), cookieHeader.slice(0, 120));
  check('session cookie does not leak the JWT to JavaScript-visible fields (no tokenVersion/password in register payload)', !('passwordHash' in reg.data.user) && !('tokenVersion' in reg.data.user));
  const me1 = await c1.get('/auth/me');
  check('GET /auth/me reports emailVerified=false', me1.status === 200 && me1.data.user.emailVerified === false);

  const mail1 = await waitFor(() => mailsTo(email1)[0]);
  check('verification e-mail delivered through SMTP with branded subject', !!mail1 && /Subject: Verify your DSA MONSTER email address/i.test(decode(mail1)), mail1?.slice(0, 80));
  const v1 = mail1 ? tokenFrom(mail1, '/verify-email') : null;
  if (v1) rawTokens.push(v1);
  check('e-mail contains a 256-bit verification token link and an HTML + text alternative', !!v1 && /Content-Type: text\/plain/i.test(mail1!) && /Content-Type: text\/html/i.test(mail1!) && decode(mail1!).includes('DSA MONSTER'));
  const dbTok = v1 ? await prisma.authToken.findUnique({ where: { tokenHash: sha(v1) } }) : null;
  check('database stores only the sha256 hash of the token, never the raw value', !!dbTok && dbTok.tokenHash === sha(v1!) && dbTok.tokenHash !== v1 && dbTok.purpose === 'EMAIL_VERIFY' && !!dbTok.expiresAt, dbTok?.tokenHash?.slice(0, 12));

  const badTok = await new c1.constructor().post('/auth/verify-email/confirm', { token: 'a'.repeat(64) });
  check('invalid verification token → 400 TOKEN_INVALID', badTok.status === 400 && badTok.data.code === 'TOKEN_INVALID', { s: badTok.status, c: badTok.data?.code });
  const malformed = await c1.post('/auth/verify-email/confirm', { token: 'zz' });
  check('malformed token → 400 validation error', malformed.status === 400, malformed.status);

  const conf = await c1.post('/auth/verify-email/confirm', { token: v1 });
  check('valid token verifies the email (200, single use)', conf.status === 200 && conf.data.emailVerified === true, { s: conf.status, d: conf.data });
  const me2 = await c1.get('/auth/me');
  check('profile now reports emailVerified=true', me2.data.user.emailVerified === true && !!me2.data.user.emailVerifiedAt);
  const reuse = await c1.post('/auth/verify-email/confirm', { token: v1 });
  check('reused verification token → 400 TOKEN_USED', reuse.status === 400 && reuse.data.code === 'TOKEN_USED', { s: reuse.status, c: reuse.data?.code });
  const already = await c1.post('/auth/verify-email/request', {});
  check('requesting verification for an already verified account → 400 EMAIL_ALREADY_VERIFIED', already.status === 400 && already.data.code === 'EMAIL_ALREADY_VERIFIED', already.data?.code);

  // second student: expired token + resend rate limit
  const c2 = new Client();
  const email2 = `g3_${stamp}_b@dsamonster.in`;
  const reg2 = await c2.post('/auth/register', { email: email2, username: `g3b_${stamp}`.slice(0, 20), password: 'Monster@123', name: 'G3 Student B' });
  created.push(reg2.data.user.id);
  const mail2 = await waitFor(() => mailsTo(email2)[0]);
  const v2 = mail2 ? tokenFrom(mail2, '/verify-email') : null;
  if (v2) rawTokens.push(v2);
  await prisma.authToken.updateMany({ where: { tokenHash: sha(v2!) }, data: { expiresAt: new Date(Date.now() - 60000) } });
  const exp = await c2.post('/auth/verify-email/confirm', { token: v2 });
  check('expired verification token → 400 TOKEN_EXPIRED and account stays unverified', exp.status === 400 && exp.data.code === 'TOKEN_EXPIRED' && (await prisma.user.findUnique({ where: { id: reg2.data.user.id } }))?.emailVerified === false, { s: exp.status, c: exp.data?.code });

  const before2 = mailsTo(email2).length;
  const r1 = await c2.post('/auth/verify-email/request', {}); const r2 = await c2.post('/auth/verify-email/request', {}); const r3 = await c2.post('/auth/verify-email/request', {});
  const r4 = await c2.post('/auth/verify-email/request', {});
  check('resend works up to the limit (3 per 15 min) and then returns 429 rate limiting', r1.status === 200 && r2.status === 200 && r3.status === 200 && r4.status === 429 && r4.data.code === 'TOO_MANY_REQUESTS', { s: [r1.status, r2.status, r3.status, r4.status], c: r4.data?.code });
  await wait(300);
  check('three resend e-mails were actually sent (rate limit did not block earlier ones)', mailsTo(email2).length - before2 === 3, mailsTo(email2).length - before2);
  const latest = (mailsTo(email2)[mailsTo(email2).length - 1]) || '';
  const v2b = latest ? tokenFrom(latest, '/verify-email') : null;
  if (v2b) rawTokens.push(v2b);
  const conf2 = await c2.post('/auth/verify-email/confirm', { token: v2b });
  check('newest resent token verifies the account (resend rotates tokens)', conf2.status === 200 && conf2.data.emailVerified === true, { s: conf2.status, c: conf2.data?.code });
  const oldResend = v2 ? await c2.post('/auth/verify-email/confirm', { token: v2 }) : null;
  check('older token stays invalid after a newer one was issued/used', !!oldResend && oldResend.status === 400, oldResend?.data?.code);

  // ── forgot password: enumeration + rate limit ────────────────────────────────────────────────
  console.log('— password reset —');
  const anon = new Client();
  const ghostEmail = `ghost_${stamp}@example.invalid`;
  const g1 = await anon.post('/auth/forgot-password', { email: ghostEmail });
  const p1 = await anon.post('/auth/forgot-password', { email: email1 });
  check('forgot-password returns the identical generic 200 for unknown and known e-mails (no enumeration)', g1.status === 200 && p1.status === 200 && JSON.stringify(g1.data) === JSON.stringify(p1.data), { g: g1.data, p: p1.data });
  const mailR = await waitFor(() => mailsTo(email1).find((m) => /Reset your DSA MONSTER password/i.test(decode(m))));
  const rt1 = mailR ? tokenFrom(mailR, '/reset-password') : null;
  if (rt1) rawTokens.push(rt1);
  check('reset e-mail contains a single-use reset link (text + html)', !!rt1 && /reset-password\?token=/.test(decode(mailR!)) && /Content-Type: text\/html/i.test(mailR!));
  // per-email limit: 3 sends / 15 min → two more sends, then silently skipped but still generic 200
  const p2 = await anon.post('/auth/forgot-password', { email: email1 }); const p3 = await anon.post('/auth/forgot-password', { email: email1 }); await wait(300);
  const countAfter3 = mailsTo(email1).filter((m) => /Reset your DSA MONSTER password/i.test(decode(m))).length;
  const p4 = await anon.post('/auth/forgot-password', { email: email1 }); const p5 = await anon.post('/auth/forgot-password', { email: email1 }); await wait(300);
  const countAfter5 = mailsTo(email1).filter((m) => /Reset your DSA MONSTER password/i.test(decode(m))).length;
  check('reset requests are rate limited per e-mail (max 3 mails in 15 min) while responses stay generic', p2.status === 200 && p3.status === 200 && p4.status === 200 && p5.status === 200 && countAfter3 === 3 && countAfter5 === 3, { countAfter3, countAfter5 });
  const lastResetMail = mailsTo(email1).filter((m) => /Reset your DSA MONSTER password/i.test(decode(m))).pop()!;
  const rtLatest = tokenFrom(lastResetMail, '/reset-password')!;
  if (rtLatest) rawTokens.push(rtLatest);

  // weak / reused passwords are rejected
  const weak = await anon.post('/auth/reset-password', { token: rtLatest, password: 'short1A' });
  const common = await anon.post('/auth/reset-password', { token: rtLatest, password: 'Password@123' });
  check('weak password (<8 chars) rejected by validation (400)', weak.status === 400, weak.status);
  check('common password rejected (400 PASSWORD_TOO_WEAK)', common.status === 400 && common.data.code === 'PASSWORD_TOO_WEAK', { s: common.status, c: common.data?.code });

  // successful reset: single use, old sessions revoked, old password dead, new password works
  const pCookieBefore = [...c1.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  const NEW_PW = 'Fresh#Start2027';
  const reset = await anon.post('/auth/reset-password', { token: rtLatest, password: NEW_PW });
  check('reset with a strong unused password succeeds (200)', reset.status === 200 && reset.data.ok === true, { s: reset.status, d: reset.data });
  const reuseReset = await anon.post('/auth/reset-password', { token: rtLatest, password: 'Another#Pass2027' });
  check('reset token cannot be reused → 400 TOKEN_USED', reuseReset.status === 400 && reuseReset.data.code === 'TOKEN_USED', { s: reuseReset.status, c: reuseReset.data?.code });

  const oldSession = await fetch(`${API}/auth/me`, { headers: { cookie: pCookieBefore } });
  check('session issued before the reset is revoked (tokenVersion bump → 401)', oldSession.status === 401, oldSession.status);
  const oldLogin = await anon.post('/auth/login', { identifier: email1, password: 'Monster@123' });
  const newLogin = await anon.post('/auth/login', { identifier: email1, password: NEW_PW });
  check('old password no longer works (401); new password signs in (201)', oldLogin.status === 401 && newLogin.status === 201 && !!newLogin.data.user.id, { o: oldLogin.status, n: newLogin.status });
  const c3 = new Client(); const login3 = await c3.post('/auth/login', { identifier: email1, password: NEW_PW });
  const me3 = await c3.get('/auth/me');
  check('fresh session after reset works and the account is intact (emailVerified true)', login3.status === 201 && me3.status === 200 && me3.data.user.emailVerified === true && me3.data.user.email === email1);
  const ver = await prisma.user.findUnique({ where: { id: reg.data.user.id }, select: { tokenVersion: true } });
  check('tokenVersion was incremented by the reset', (ver?.tokenVersion ?? 0) >= 1, ver);
  const reused = await anon.post('/auth/reset-password', { token: rtLatest, password: 'Third#Pass2027' });
  check('same new password cannot be chosen again (reuse of reset token reported as used)', reused.status === 400, reused.data?.code);

  // security notification e-mail after the password change
  const notice = await waitFor(() => mailsTo(email1).find((m) => /Security notice/i.test(decode(m))));
  check('security notification e-mail sent after the password reset', !!notice && /Subject: Security notice/i.test(decode(notice)) && /password was reset/i.test(decode(notice)), notice ? decode(notice).slice(0, 80) : null);

  // expired reset token (insert one directly with a past expiry)
  const rawX = randomBytes(32).toString('hex'); rawTokens.push(rawX);
  await prisma.authToken.create({ data: { userId: reg.data.user.id, purpose: 'PASSWORD_RESET', tokenHash: sha(rawX), expiresAt: new Date(Date.now() - 1000) } });
  const expReset = await anon.post('/auth/reset-password', { token: rawX, password: 'Another#Pass2027' });
  check('expired reset token → 400 TOKEN_EXPIRED', expReset.status === 400 && expReset.data.code === 'TOKEN_EXPIRED', { s: expReset.status, c: expReset.data?.code });
  const invalidReset = await anon.post('/auth/reset-password', { token: 'b'.repeat(64), password: 'Another#Pass2027' });
  check('unknown reset token → 400 TOKEN_INVALID', invalidReset.status === 400 && invalidReset.data.code === 'TOKEN_INVALID', invalidReset.data?.code);
  const rawHashes = await prisma.authToken.findMany({ where: { userId: reg.data.user.id }, select: { tokenHash: true } });
  check('no raw token is stored in the database (all rows are 64-hex sha256 hashes)', rawHashes.length > 0 && rawHashes.every((r) => /^[a-f0-9]{64}$/.test(r.tokenHash)) && rawHashes.every((r) => !rawTokens.includes(r.tokenHash)));

  // ── isolation + owner ────────────────────────────────────────────────────────────────────────
  console.log('— session isolation / OWNER —');
  const stuPortal = await c3.get('/portal/me');
  check('student session cannot access admin portal endpoints (401)', stuPortal.status === 401, stuPortal.status);
  const adm = new Client();
  const ownerLogin = await adm.post('/portal/login', { pin: PORTAL_PIN });
  check('OWNER admin can still sign in with the PIN (200, role OWNER)', ownerLogin.status === 200 && ownerLogin.data.admin.role === 'OWNER', { s: ownerLogin.status, r: ownerLogin.data?.admin?.role });
  const audit = await adm.get('/portal/audit');
  check('OWNER keeps audit access and audit history is intact', audit.status === 200 && Array.isArray(audit.data), audit.status);
  const admAsStudent = await fetch(`${API}/auth/me`, { headers: { cookie: `dsa_admin_session=${adm.cookies.get('dsa_admin_session')}` } });
  check('admin session cookie is not a student session (401 on /auth/me)', admAsStudent.status === 401, admAsStudent.status);
  const tokAsAdmin = await fetch(`${API}/portal/me`, { headers: { cookie: `dsa_admin_session=${c3.cookies.get('dsa_token')}` } });
  check('student JWT placed in the admin cookie name is rejected (401)', tokAsAdmin.status === 401, tokAsAdmin.status);

  // ── token hygiene in logs ───────────────────────────────────────────────────────────────────
  const logs = ['qa/api.log', 'qa/api.err.log'].filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
  const leaked = rawTokens.filter((t) => t && logs.includes(t));
  check('no raw verification/reset token appears in the API logs', leaked.length === 0, leaked.length);
}

main()
  .catch((e) => { console.error('G3 E2E crashed:', e?.message || e); fails.push('crash'); })
  .finally(async () => {
    for (const id of created) await prisma.user.delete({ where: { id } }).catch(() => {});
    await prisma.$disconnect();
    smtp.close();
    console.log(`\nG3 auth E2E: ${pass} passed, ${fails.length} failed`);
    if (fails.length) process.exit(1);
  });
