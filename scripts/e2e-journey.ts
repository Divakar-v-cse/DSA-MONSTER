/**
 * G4 Phase 7 — full production journey through the real API, real judge, real certificate pipeline:
 *   register → verify email → login → complete a learning topic → submit an Arena problem →
 *   pass the final exam → certificate (PDF + e-mail job with retries) → public verification →
 *   reset password → old session rejected → OWNER admin login → manage an exam → audit log.
 *
 * Needs the API in "G4 mode" with SMTP pointed at this script's mock server on 127.0.0.1:2526
 * (SMTP_HOST=127.0.0.1 SMTP_PORT=2526 SMTP_SECURE=false SMTP_FROM=... CERT_EMAIL_MAX_ATTEMPTS=4
 *  JOB_RETRY_BASE_MS=200) and the web app running on :3000.
 *
 *   npx tsx scripts/e2e-journey.ts
 */
import { PrismaClient } from '@prisma/client';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { LANG_TRACKS } from '../apps/api/prisma/data/langtrack/index';
import type { AuthoredTopic } from '../apps/api/prisma/data/langtrack-types';
import { FINAL_EXAMS } from '../apps/api/prisma/data/final-exams';
import { ARENA_PROBLEMS } from '../apps/api/src/arena/arena-bank';
import { databaseUrl, API_DIR } from './db-utils';
import { startMockSmtp, decodeMail } from './lib/mock-smtp';

const API = 'http://127.0.0.1:4000/api/v1';
const WEB = 'http://127.0.0.1:3000';
const MOCK_PORT = 2526;
const OWNER_PIN = process.env.PORTAL_PIN || 'Killerdivi';
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });

let pass = 0; const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => { if (ok) pass++; else fails.push(name); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 320) : ''}`); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until<T>(fn: () => Promise<T | null | undefined | false>, ms = 20000): Promise<T | null> { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn(); if (v) return v as T; await wait(200); } return null; }

const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`;
const stamp = Date.now().toString(36);
const UA = 'G4-Journey/1.0';

class Client {
  cookies = new Map<string, string>();
  async req(method: string, path: string, body?: any) {
    const headers: any = { 'x-forwarded-for': RUN_IP, 'user-agent': UA };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const cookie = [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    if (cookie) headers.cookie = cookie;
    if (method !== 'GET') headers['x-admin-csrf'] = this.cookies.get('dsa_admin_csrf') || '';
    const res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    for (const sc of res.headers.getSetCookie()) { const [pair] = sc.split(';'); const i = pair.indexOf('='); const k = pair.slice(0, i); const v = pair.slice(i + 1); if (v === '') this.cookies.delete(k); else this.cookies.set(k, v); }
    const text = await res.text(); let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 300) }; }
    return { status: res.status, data, text };
  }
  get = (p: string) => this.req('GET', p);
  post = (p: string, b?: any) => this.req('POST', p, b);
}

function answersFor(slug: string, language: string) {
  const e = FINAL_EXAMS.find((x) => x.slug === slug)!;
  return e.questions.map((q, i) => {
    const questionId = `feq--${slug}--${i}`;
    if (q.kind === 'MCQ') return { questionId, answer: q.answer };
    if (q.kind === 'OUTPUT' || q.kind === 'DEBUG') return { questionId, answer: q.answer };
    const lang = q.language === 'any' ? language : q.language!;
    const p = ARENA_PROBLEMS.find((x) => x.slug === q.arenaProblemSlug);
    if (!p) throw new Error('missing arena problem ' + q.arenaProblemSlug);
    return { questionId, language: lang, sourceCode: p.solution };
  });
}

let smtp: Awaited<ReturnType<typeof startMockSmtp>>;
let userId = ''; let examId = ''; let certCode = '';

async function main() {
  smtp = await startMockSmtp(MOCK_PORT);
  const email = `journey_${stamp}@dsamonster.in`;
  const PASSWORD = 'Monster@123';
  const NEW_PASSWORD = 'Journey#New2027';
  const c = new Client();

  // 1 ── register
  console.log('— 1. register student —');
  const reg = await c.post('/auth/register', { email, username: `journey_${stamp}`.slice(0, 22), password: PASSWORD, name: 'Journey Student' });
  userId = reg.data?.user?.id || '';
  check('student registers (201) with an unverified e-mail and an HttpOnly session cookie', reg.status === 201 && reg.data.user.emailVerified === false && !!c.cookies.get('dsa_token'), { s: reg.status });

  // 2 ── verify e-mail
  console.log('— 2. verify email —');
  const vMail = await until(async () => smtp.mailsTo(email).find((m) => /Verify your DSA MONSTER email/i.test(decodeMail(m))) || null, 8000);
  const token = vMail ? (/verify-email\?token=([a-f0-9]{64})/.exec(decodeMail(vMail)) || [])[1] : null;
  check('verification e-mail delivered with a single-use token link', !!token, vMail ? decodeMail(vMail).slice(0, 80) : null);
  const ver = await c.post('/auth/verify-email/confirm', { token });
  const me1 = await c.get('/auth/me');
  check('email is verified and the profile reflects it', ver.status === 200 && ver.data.emailVerified === true && me1.data.user.emailVerified === true, ver.data);

  // 3 ── login
  console.log('— 3. login —');
  const login = new Client();
  const lr = await login.post('/auth/login', { identifier: email, password: PASSWORD });
  check('student signs in with e-mail + password (201)', lr.status === 201 && !!login.cookies.get('dsa_token') && lr.data.user.emailVerified === true, lr.status);

  // 4 ── complete a learning topic (real 8-stage flow, real judge)
  console.log('— 4. complete a learning topic —');
  const topic = (LANG_TRACKS.python.topics.filter((t) => t.status === 'PUBLISHED') as AuthoredTopic[])[0];
  const base = `/tracks/python/topics/${topic.slug}`;
  const open = await login.get(base);
  check('topic workspace opens for the student', open.status === 200 && !!open.data.topic, open.status);
  const p1 = await login.post(`${base}/progress`, { stage: 'concept' });
  const p2 = await login.post(`${base}/progress`, { stage: 'visual' });
  const p3 = await login.post(`${base}/progress`, { stage: 'code' });
  check('read → visual → code stages saved', p1.data?.progress?.conceptDone === true && p2.data?.progress?.visualDone === true && p3.data?.progress?.codeDone === true, [p1.status, p2.status, p3.status]);
  const tc = await login.post(`${base}/teacher/check`, { answer: topic.teacher.check.answer });
  check('teacher check answered correctly', tc.status === 201 && tc.data.passed === true, tc.data?.passed);
  let solved = 0; let lastSubmit: any = null;
  for (const prob of topic.problems) {
    lastSubmit = await login.post(`${base}/submit`, { problem: prob.slug, language: 'python', sourceCode: prob.solution });
    if (lastSubmit.data?.accepted) solved++;
  }
  check(`all ${topic.problems.length} topic problems accepted by the real Python sandbox`, solved === topic.problems.length && lastSubmit?.data?.stageFlags?.logicPassed === true, { solved, total: topic.problems.length });
  const ma = await login.post(`${base}/mastery/attempt`, { answers: topic.mastery.questions.map((q: any) => q.answer) });
  check('mastery test passed at 100%', ma.status === 201 && ma.data.passed === true && ma.data.score === 100, ma.data?.score);
  const done = await login.post(`${base}/complete`, {});
  check('topic completed and XP rewarded', done.status === 201 && done.data.completed === true && done.data.reward?.xp > 0, done.data?.message);

  // 5 ── submit an Arena problem
  console.log('— 5. submit an Arena problem —');
  const arenaProblem = ARENA_PROBLEMS.find((x) => x.slug === 'arena-max-in-array')!;
  const arena = await login.post(`/arena/problems/${arenaProblem.slug}/submit`, { language: 'python', sourceCode: arenaProblem.solution });
  check('Arena submission accepted on every hidden test and awards XP', arena.status === 201 && arena.data.accepted === true && arena.data.passedTests === arena.data.totalTests && arena.data.xpAwarded > 0, { s: arena.status, a: arena.data?.accepted });

  // 6 ── final exam (curriculum fixture: mark remaining python topics complete so the student is eligible)
  console.log('— 6. final examination —');
  const topics = await prisma.trackTopic.findMany({ where: { languageId: 'lang--python', published: true }, select: { id: true } });
  for (const t of topics) {
    await prisma.topicCompletion.upsert({ where: { userId_topicId: { userId, topicId: t.id } }, create: { userId, languageId: 'lang--python', topicId: t.id, badgeKey: 'e2e-fixture', xpAwarded: 0 }, update: {} });
  }
  const det = await login.get('/exams/final-python');
  check('python final exam is unlocked for the student', det.status === 200 && det.data.eligibility.eligible === true, det.data?.eligibility?.reasons);
  check('exam payload carries no answers or hidden tests', det.data.questions.every((q: any) => !('answer' in q) && !('explanation' in q) && !('tests' in q)));
  const start = await login.post('/exams/final-python/start');
  check('exam attempt started with a server-side deadline', start.status === 201 && start.data.remainingSec > 0, start.status);
  // the certificate e-mail will hit two transient SMTP failures before it can be delivered (job retry proof)
  smtp.failCount.set(email.toLowerCase(), 2);
  const sub = await login.post('/exams/final-python/submit', { attemptId: start.data.attemptId, answers: answersFor('final-python', 'python') });
  const coding = (sub.data?.breakdown || []).filter((b: any) => b.kind === 'CODING');
  check('final exam passed with every coding task judged by the sandbox', sub.status === 201 && sub.data.passed === true && coding.length === 2 && coding.every((b: any) => b.verdict === 'CORRECT'), { p: sub.data?.percent });

  // 7 ── certificate
  console.log('— 7. certificate —');
  certCode = sub.data?.certificate?.code || '';
  check('certificate issued with a DSA-YYYY-XXXXXXXX code', /^DSA-\d{4}-[A-Z0-9]{8}$/.test(certCode) && sub.data.certificate.created === true, certCode);
  const pdf = await fetch(`${API}/verify/${certCode}/pdf`);
  const pdfBuf = Buffer.from(await pdf.arrayBuffer());
  check('certificate PDF generated (real PDF, stored outside the web root)', pdf.status === 200 && pdfBuf.slice(0, 5).toString() === '%PDF-' && pdfBuf.length > 20000 && existsSync(join(API_DIR, 'storage', 'certificates', `${certCode}.pdf`)), pdf.status);
  const certRow = await prisma.certificate.findUnique({ where: { code: certCode } });
  const certMail = await until(async () => {
    const cert = await prisma.certificate.findUnique({ where: { id: certRow!.id } });
    return cert?.emailStatus === 'SENT' ? cert : null;
  }, 30000);
  const delivered = smtp.mailsTo(email).filter((m) => decodeMail(m).includes(certCode));
  check('certificate e-mail job retried through 2 SMTP failures and then delivered exactly one e-mail', !!certMail && certMail.emailAttempts === 3 && delivered.length === 1, certMail ? { s: certMail.emailStatus, a: certMail.emailAttempts, mails: delivered.length } : await prisma.certificate.findUnique({ where: { id: certRow!.id }, select: { emailStatus: true, emailAttempts: true, emailLastError: true } }));
  check('delivered e-mail carries the certificate code, verify link and PDF attachment', delivered.length === 1 && decodeMail(delivered[0]).includes(`/verify/${certCode}`) && decodeMail(delivered[0]).includes('application/pdf'));

  // 8 ── public verification
  console.log('— 8. public verification —');
  const pub = await new Client().get(`/verify/${certCode}`);
  check('public verification returns VALID with course, score and recipient', pub.status === 200 && pub.data.valid === true && pub.data.status === 'VALID' && pub.data.scorePercent >= 70 && !!pub.data.courseTitle, pub.data?.status);
  check('public payload contains no private fields', !pub.data.email && !pub.data.userId && !pub.text.includes(email), Object.keys(pub.data || {}));
  const qr = await fetch(`${API}/verify/${certCode}/qr`);
  check('QR code served for the certificate', qr.status === 200 && (qr.headers.get('content-type') || '').includes('image/png'));
  try {
    const page = await fetch(`${WEB}/verify/${certCode}`);
    const html = await page.text();
    check('public web page /verify/[code] renders the certificate as valid', page.status === 200 && (html.includes(certCode) || html.includes('VALID') || html.includes('Valid')), page.status);
  } catch (e: any) {
    check('public web page /verify/[code] renders the certificate as valid', false, String(e.message).slice(0, 120));
  }

  // 9 ── password reset
  console.log('— 9. reset password —');
  const anon = new Client();
  const fp = await anon.post('/auth/forgot-password', { email });
  const rMail = await until(async () => smtp.mailsTo(email).find((m) => /Reset your DSA MONSTER password/i.test(decodeMail(m))) || null, 8000);
  const rTok = rMail ? (/reset-password\?token=([a-f0-9]{64})/.exec(decodeMail(rMail)) || [])[1] : null;
  check('forgot-password returns the generic response and sends a reset link', fp.status === 200 && !!fp.data.message && !!rTok);
  const reset = await anon.post('/auth/reset-password', { token: rTok, password: NEW_PASSWORD });
  check('password reset succeeds with a strong new password', reset.status === 200 && reset.data.ok === true, reset.data);

  // 10 ── old sessions rejected, new login works
  console.log('— 10. old sessions rejected —');
  const oldMe = await login.get('/auth/me');
  const oldMe2 = await c.get('/auth/me');
  check('both sessions issued before the reset are rejected (401)', oldMe.status === 401 && oldMe2.status === 401, [oldMe.status, oldMe2.status]);
  const oldPw = await new Client().post('/auth/login', { identifier: email, password: PASSWORD });
  const fresh = new Client();
  const newPw = await fresh.post('/auth/login', { identifier: email, password: NEW_PASSWORD });
  check('old password rejected (401) and new password signs in (201)', oldPw.status === 401 && newPw.status === 201 && (await fresh.get('/auth/me')).status === 200, { old: oldPw.status, n: newPw.status });
  const sessions = await fresh.get('/auth/sessions');
  check('after the reset only the fresh session is active', sessions.status === 200 && sessions.data.length === 1 && sessions.data[0].current === true, sessions.data?.length);

  // 11 ── OWNER admin login
  console.log('— 11. admin portal (OWNER) —');
  const adm = new Client();
  const al = await adm.post('/portal/login', { pin: OWNER_PIN });
  check('OWNER signs in to the admin portal with the PIN', al.status === 200 && al.data.admin.role === 'OWNER', { s: al.status, r: al.data?.admin?.role });

  // 12 ── manage an exam + audit log
  console.log('— 12. manage an exam + audit —');
  const slug = `journey-exam-${stamp}`;
  const draft = await adm.post('/portal/final-exams', {
    slug, kind: 'TRACK', languageKey: 'python', scope: 'python', title: 'Journey Smoke Exam', durationMin: 20, passPercent: 60, maxAttempts: 2, requiresTopicsOf: 'python', published: false,
    questions: [
      { kind: 'MCQ', prompt: 'Which keyword prints in Python?', options: ['echo', 'print'], answer: '1', points: 1 },
      { kind: 'OUTPUT', prompt: 'What does print(2 + 5) output?', answer: '7', points: 2 },
      { kind: 'CODING', prompt: 'Print the largest of n numbers.', language: 'python', arenaProblemSlug: 'arena-max-in-array', points: 6 },
    ],
  });
  examId = draft.data?.id || '';
  check('OWNER creates a new exam draft via the admin editor', draft.status === 201 && draft.data.status === 'DRAFT' && draft.data.questions.length === 3, { s: draft.status, e: draft.data?.errors });
  const published = await adm.post(`/portal/final-exams/${examId}/publish`, {});
  check('OWNER publishes the exam', published.status === 200 && published.data.status === 'PUBLISHED', published.data?.status);
  const edited = await adm.req('PATCH', `/portal/final-exams/${examId}`, { passPercent: 65 });
  check('OWNER edits the published exam (pass mark 65%)', edited.status === 200 && edited.data.passPercent === 65, { s: edited.status, e: edited.data?.errors });
  const audit = await adm.get('/portal/audit');
  const actions = (audit.data?.items || audit.data || []).map((a: any) => `${a.action}:${a.target}`);
  check('audit log records the exam create/publish/update by the OWNER', audit.status === 200 && actions.some((a: string) => a === `exam.created:${slug}`) && actions.some((a: string) => a === `exam.published:${slug}`) && actions.some((a: string) => a === `exam.updated:${slug}`), actions.filter((a: string) => a.includes(slug)).slice(0, 5));
  const sys = await adm.get('/portal/system/status?email=0');
  check('operator status shows database up, Redis and the job queue connected', sys.status === 200 && sys.data.database === 'up' && sys.data.redis === 'redis' && sys.data.jobs.store === 'redis', sys.data?.redis);
  const ready = await (await fetch(`${API}/health/ready`)).json();
  check('readiness endpoint reports ready at the end of the journey', ready.status === 'ready' && ready.checks.database === 'up', ready.status);
}

main()
  .catch((e) => { console.error('Journey crashed:', e?.stack || e?.message || e); fails.push('crash'); })
  .finally(async () => {
    try {
      if (examId) { await prisma.finalExamAttempt.deleteMany({ where: { examId } }).catch(() => undefined); await prisma.finalExam.delete({ where: { id: examId } }).catch(() => undefined); }
      if (certCode) { const f = join(API_DIR, 'storage', 'certificates', `${certCode}.pdf`); if (existsSync(f)) try { unlinkSync(f); } catch { /* ignore */ } }
      if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
    } catch { /* ignore */ }
    await prisma.$disconnect();
    smtp?.close();
    console.log(`\nG4 production journey: ${pass} passed, ${fails.length} failed`);
    process.exit(fails.length ? 1 : 0);
  });
