/**
 * G2 completion E2E — real final exams in all five languages, real certificate issuance, public
 * verification, PDF/QR, admin certificate management, optional email delivery and the admin exam editor.
 *
 *   npx tsx scripts/e2e-certificates.ts
 *
 * Fixtures: throwaway students (c__e2e_*), whose curriculum progress (TopicCompletion rows, badgeKey
 * 'e2e-fixture') is seeded directly in the DB — that is learning progress only. Certificates are NEVER
 * seeded: every certificate checked here is earned by submitting a real final exam through the API and
 * graded by the real sandbox judge. Everything is removed again in cleanup().
 */
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { createRequire } from 'module';
import { FINAL_EXAMS } from '../apps/api/prisma/data/final-exams';
import { ARENA_PROBLEMS } from '../apps/api/src/arena/arena-bank';
import { LocalSandboxProvider } from '../apps/api/src/judge/local-sandbox';
import { EXAM_BROKEN_PROGRAMS, EXAM_REFERENCE_SOLUTIONS } from './exam-reference-solutions';
import { databaseUrl, API_DIR } from './db-utils';

const requirec = createRequire(import.meta.url);
const jsQR = requirec('jsqr');
const { PNG } = requirec('pngjs');

const API = 'http://127.0.0.1:4000/api/v1';
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // per-run client IP: isolates shared (Redis) rate-limit buckets between runs
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
const provider = new LocalSandboxProvider();

let pass = 0;
const fails: string[] = [];
function check(name: string, ok: boolean, extra?: unknown) {
  if (ok) pass++;
  else fails.push(name);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 320) : ''}`);
}

class Client {
  cookies = new Map<string, string>();
  async req(method: string, path: string, body?: any, opts: { csrf?: boolean } = {}) {
    const headers: any = { 'x-forwarded-for': RUN_IP };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const cookie = [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    if (cookie) headers.cookie = cookie;
    if (opts.csrf !== false && method !== 'GET') headers['x-admin-csrf'] = this.cookies.get('dsa_admin_csrf') || '';
    const res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    for (const sc of res.headers.getSetCookie()) {
      const [pair] = sc.split(';');
      const idx = pair.indexOf('=');
      const k = pair.slice(0, idx);
      const v = pair.slice(idx + 1);
      if (v === '') this.cookies.delete(k);
      else this.cookies.set(k, v);
    }
    const text = await res.text();
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 400) }; }
    return { status: res.status, data, text, headers: res.headers };
  }
  get = (p: string) => this.req('GET', p);
  post = (p: string, b?: any, o?: any) => this.req('POST', p, b, o);
}

const stamp = Date.now().toString(36);
const createdUserIds: string[] = [];
const issuedCertCodes: string[] = [];
const createdExamIds: string[] = [];
let tempAdminId: string | null = null;

async function registerStudent(tag: string) {
  const c = new Client();
  const email = `c__e2e_${tag}_${stamp}@dsamonster.in`;
  const r = await c.post('/auth/register', { email, username: `ce2e_${tag}_${stamp}`.slice(0, 28), password: 'Monster@123', name: `Cert E2E ${tag}` });
  if (!r.data?.user?.id) throw new Error(`register ${tag} failed: ${JSON.stringify(r.data).slice(0, 200)}`);
  createdUserIds.push(r.data.user.id);
  return { c, id: r.data.user.id as string, email };
}

const langs = async () => (await prisma.language.findMany({ orderBy: { order: 'asc' }, select: { key: true } })).map((l) => l.key);

/** Fixture (progress only): mark every published topic of the given tracks as completed for the user. */
async function seedCurriculum(userId: string, langKeys: string[]) {
  let n = 0;
  for (const k of langKeys) {
    const topics = await prisma.trackTopic.findMany({ where: { languageId: `lang--${k}`, published: true }, select: { id: true } });
    for (const t of topics) {
      await prisma.topicCompletion.create({ data: { userId, languageId: `lang--${k}`, topicId: t.id, badgeKey: 'e2e-fixture', xpAwarded: 0 } });
      n++;
    }
  }
  return n;
}

const exam = (slug: string) => {
  const e = FINAL_EXAMS.find((x) => x.slug === slug);
  if (!e) throw new Error('missing exam ' + slug);
  return e;
};

/** Reference solution for a coding question in the language it is answered in. */
function solutionFor(problemSlug: string, lang: string): string {
  if (lang === 'python') {
    const p = ARENA_PROBLEMS.find((x) => x.slug === problemSlug);
    if (!p) throw new Error('missing arena problem ' + problemSlug);
    return p.solution;
  }
  const s = EXAM_REFERENCE_SOLUTIONS[problemSlug]?.[lang];
  if (!s) throw new Error(`no ${lang} reference solution for ${problemSlug}`);
  return s;
}

type CodingMode = 'wrong' | 'compile' | 'runtime';
function answersFor(slug: string, mode: 'correct' | 'wrong', opts: { language?: string; coding?: CodingMode } = {}) {
  const e = exam(slug);
  return e.questions.map((q, i) => {
    const questionId = `feq--${slug}--${i}`;
    if (q.kind === 'MCQ') return { questionId, answer: mode === 'correct' ? q.answer : String((Number(q.answer) + 1) % (q.options?.length || 2)) };
    if (q.kind === 'OUTPUT' || q.kind === 'DEBUG') return { questionId, answer: mode === 'correct' ? q.answer : 'definitely-wrong' };
    const lang = q.language === 'any' ? (opts.language || 'python') : q.language!;
    let sourceCode: string;
    if (mode === 'correct') sourceCode = solutionFor(q.arenaProblemSlug!, lang);
    else if (opts.coding === 'compile') sourceCode = EXAM_BROKEN_PROGRAMS[lang].compile;
    else if (opts.coding === 'runtime') sourceCode = EXAM_BROKEN_PROGRAMS[lang].runtime;
    else sourceCode = lang === 'python' ? 'print(-999999)' : EXAM_BROKEN_PROGRAMS[lang].wrong;
    return { questionId, language: lang, sourceCode };
  });
}

async function main() {
  const ownerBefore = await prisma.admin.count({ where: { role: 'OWNER', active: true } });
  check('owner admin exists before the run (untouched by tests)', ownerBefore >= 1, ownerBefore);
  const auditBefore = await prisma.adminAuditLog.count();

  // ── A. judge verdicts in every compiled/interpreted language used by the track finals ──────────
  console.log('— judge verdicts per language (real sandbox) —');
  const VERDICT_CASES = [
    { lang: 'c', problem: 'arena-max-in-array' },
    { lang: 'cpp', problem: 'arena-l2-fibonacci' },
    { lang: 'java', problem: 'arena-reverse-string' },
    { lang: 'javascript', problem: 'arena-sum-of-evens' },
  ];
  for (const vc of VERDICT_CASES) {
    const p = ARENA_PROBLEMS.find((x) => x.slug === vc.problem)!;
    const tests = p.tests.map((t) => ({ input: t.input, expected: t.output }));
    const run = async (src: string, timeLimitMs = 6000) => (await provider.evaluate(src, vc.lang as any, tests, { timeLimitMs, memoryLimitMb: 256 })) as any;
    const ok = await run(solutionFor(vc.problem, vc.lang));
    check(`[${vc.lang}] correct solution → all ${tests.length} tests ACCEPTED`, ok.results.length === tests.length && ok.results.every((r: any) => r.status === 'ACCEPTED'), ok.results.map((r: any) => r.status));
    const wrong = await run(EXAM_BROKEN_PROGRAMS[vc.lang].wrong);
    check(`[${vc.lang}] wrong output → WRONG_ANSWER`, wrong.results.some((r: any) => r.status === 'WRONG_ANSWER'), wrong.results.map((r: any) => r.status));
    const comp = await run(EXAM_BROKEN_PROGRAMS[vc.lang].compile);
    if (vc.lang === 'javascript') {
      // JavaScript is interpreted: a syntax error is reported by Node at run time as a SyntaxError
      check('[javascript] syntax error → RUNTIME_ERROR with SyntaxError reported (no compile step)', comp.results.some((r: any) => r.status === 'RUNTIME_ERROR' && /SyntaxError/i.test(String(r.stderr || ''))), comp.results.map((r: any) => ({ s: r.status, e: String(r.stderr || '').slice(0, 60) })));
    } else {
      check(`[${vc.lang}] syntax error → COMPILE_ERROR with compiler message`, comp.results.every((r: any) => r.status === 'COMPILE_ERROR') && String(comp.compileOutput || '').length > 0, { s: comp.results.map((r: any) => r.status), out: String(comp.compileOutput || '').slice(0, 80) });
    }
    const rt = await run(EXAM_BROKEN_PROGRAMS[vc.lang].runtime);
    check(`[${vc.lang}] runtime crash → RUNTIME_ERROR`, rt.results.some((r: any) => r.status === 'RUNTIME_ERROR'), rt.results.map((r: any) => r.status));
    const tl = await run(EXAM_BROKEN_PROGRAMS[vc.lang].timeout, 500);
    check(`[${vc.lang}] infinite loop → TIME_LIMIT_EXCEEDED within the limit`, tl.results.some((r: any) => r.status === 'TIME_LIMIT_EXCEEDED'), tl.results.map((r: any) => r.status));
  }

  // ── B. eligibility, failed attempt, pass, duplicate protection (python) ─────────────────────
  console.log('— eligibility / failure / pass / duplicates —');
  const A = await registerStudent('a');
  const seeded = await seedCurriculum(A.id, ['python']);
  check('fixture: python curriculum completed for student A (progress fixture only)', seeded > 0, seeded);

  const exList = await A.c.get('/exams');
  check('GET /exams lists the six finals with eligibility', exList.status === 200 && exList.data.length === 6 && exList.data.every((e: any) => typeof e.eligibility?.eligible === 'boolean'), exList.data?.length);

  const detA = await A.c.get('/exams/final-python');
  check('eligible student: python final shows eligible', detA.status === 200 && detA.data.eligibility.eligible === true, detA.data?.eligibility);
  check('exam detail never exposes answers or explanations', detA.data.questions.every((q: any) => !('answer' in q) && !('explanation' in q) && !('arenaProblem' in q)), Object.keys(detA.data.questions[0]));

  const B = await registerStudent('b');
  const detB = await B.c.get('/exams/final-python');
  check('ineligible student: curriculum incomplete is reported', detB.status === 200 && detB.data.eligibility.eligible === false && detB.data.eligibility.reasons.includes('TRACK_CURRICULUM_INCOMPLETE'), detB.data?.eligibility?.reasons);
  const startB = await B.c.post('/exams/final-python/start');
  check('ineligible student cannot start the exam (403 EXAM_NOT_ELIGIBLE)', startB.status === 403 && startB.data.code === 'EXAM_NOT_ELIGIBLE', { s: startB.status, c: startB.data?.code });

  const startA1 = await A.c.post('/exams/final-python/start');
  check('eligible student starts an attempt', startA1.status === 201 && !!startA1.data.attemptId && startA1.data.remainingSec > 2500, startA1.data);
  const startA1again = await A.c.post('/exams/final-python/start');
  check('starting again resumes the same active attempt', startA1again.data.attemptId === startA1.data.attemptId && startA1again.data.resumed === true);
  const failA = await A.c.post('/exams/final-python/submit', { attemptId: startA1.data.attemptId, answers: answersFor('final-python', 'wrong') });
  check('failed exam scores below pass mark and issues no certificate', failA.status === 201 && failA.data.passed === false && failA.data.certificate === null && failA.data.percent < 70, { p: failA.data?.percent, passed: failA.data?.passed });
  const certsA0 = await A.c.get('/certificates');
  check('no certificate exists after a failed attempt', certsA0.status === 200 && certsA0.data.length === 0, certsA0.data?.length);
  const resubmit = await A.c.post('/exams/final-python/submit', { attemptId: startA1.data.attemptId, answers: [] });
  check('resubmitting a closed attempt is rejected (409 EXAM_ATTEMPT_CLOSED)', resubmit.status === 409 && resubmit.data.code === 'EXAM_ATTEMPT_CLOSED', resubmit.data?.code);

  const startA2 = await A.c.post('/exams/final-python/start');
  const passA = await A.c.post('/exams/final-python/submit', { attemptId: startA2.data.attemptId, answers: answersFor('final-python', 'correct') });
  check('correct submission passes the exam', passA.status === 201 && passA.data.passed === true && passA.data.percent >= 70, { p: passA.data?.percent, b: passA.data?.breakdown?.filter((b: any) => b.verdict !== 'CORRECT') });
  check('coding answers were judged by the sandbox (passedTests = totalTests)', passA.data.breakdown.filter((b: any) => b.kind === 'CODING').every((b: any) => b.verdict === 'CORRECT' && b.passedTests === b.totalTests && b.totalTests > 0), passA.data.breakdown.filter((b: any) => b.kind === 'CODING'));
  const cert = passA.data.certificate;
  check('real certificate issued for the python final with DSA-YYYY-XXXXXXXX code', !!cert && /^DSA-\d{4}-[A-Z0-9]{8}$/.test(cert.code) && cert.created === true && cert.status === 'VALID', cert);
  if (cert?.code) issuedCertCodes.push(cert.code);
  const certsA1 = await A.c.get('/certificates');
  check('student certificate list contains it', certsA1.data.length === 1 && certsA1.data[0].code === cert.code && certsA1.data[0].pdfUrl);

  const detA2 = await A.c.get('/exams/final-python');
  check('eligibility now reports passed + certificate', detA2.data.eligibility.passed === true && detA2.data.eligibility.certificate?.code === cert.code);
  const startAgain = await A.c.post('/exams/final-python/start');
  check('a passed student cannot start the exam again (409 EXAM_ALREADY_PASSED)', startAgain.status === 409 && startAgain.data.code === 'EXAM_ALREADY_PASSED', startAgain.data?.code);
  const countA = await prisma.certificate.count({ where: { userId: A.id } });
  check('exactly one certificate row exists for the student despite the retry', countA === 1, countA);
  const certRowDb = await prisma.certificate.findUnique({ where: { code: cert.code } });
  check('certificate was issued from real exam data (score stored, recipient = registered name)', certRowDb?.recipientName === 'Cert E2E a' && certRowDb.scorePercent === passA.data.percent && certRowDb.examSlug === 'final-python', { name: certRowDb?.recipientName, score: certRowDb?.scorePercent });

  // ── C. public verification + PDF + QR ───────────────────────────────────────────────────────
  console.log('— public verification / PDF / QR —');
  const pub = new Client();
  const v = await pub.get(`/verify/${cert.code}`);
  check('valid certificate verifies publicly', v.status === 200 && v.data.valid === true && v.data.status === 'VALID' && v.data.recipientName === 'Cert E2E a' && /Python Track Final/.test(v.data.courseTitle) && v.data.scorePercent >= 70, v.data);
  check('public payload exposes no private fields', !v.data.email && !v.data.userId && !v.data.passwordHash && !v.data.username && !v.text.includes(A.email) && !v.text.includes('passwordHash'), Object.keys(v.data));
  const bad = await pub.get('/verify/DSA-2027-ZZZZZZZZ');
  check('unknown code → NOT_FOUND', bad.status === 200 && bad.data.found === false && bad.data.status === 'NOT_FOUND' && bad.data.valid === false, bad.data);
  const junk = await pub.get('/verify/not-a-code');
  check('malformed code → NOT_FOUND', junk.data.status === 'NOT_FOUND' && junk.data.valid === false, junk.data);
  const badPdf = await fetch(`${API}/verify/DSA-2027-ZZZZZZZZ/pdf`);
  check('PDF for unknown code → 404', badPdf.status === 404, badPdf.status);

  const pdfRes = await fetch(`${API}/verify/${cert.code}/pdf`);
  const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
  const pages = (pdfBuf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  check('certificate PDF generated (application/pdf, %PDF, real pages)', pdfRes.status === 200 && pdfRes.headers.get('content-type') === 'application/pdf' && pdfBuf.slice(0, 5).toString() === '%PDF-' && pdfBuf.length > 20000 && pages >= 1, { status: pdfRes.status, bytes: pdfBuf.length, pages });
  const stored = join(API_DIR, 'storage', 'certificates', `${cert.code}.pdf`);
  check('generated PDF is stored in the non-public storage directory', existsSync(stored), stored);

  const qrRes = await fetch(`${API}/verify/${cert.code}/qr`);
  const qrBuf = Buffer.from(await qrRes.arrayBuffer());
  const png = PNG.sync.read(qrBuf);
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  const qrUrl = String(decoded?.data ?? '').trim();
  check('QR code decodes to the exact public verification URL', qrRes.status === 200 && qrUrl === v.data.verificationUrl && qrUrl.endsWith('/verify/' + cert.code), { qrUrl, exp: v.data.verificationUrl });

  // ── D. optional email delivery (SMTP not configured locally) ────────────────────────────────
  console.log('— email delivery status —');
  let certAfterIssue = await prisma.certificate.findUnique({ where: { id: certRowDb!.id } });
  check('email delivery is optional: issuance succeeds and status is SKIPPED without SMTP config', certAfterIssue?.emailStatus === 'SKIPPED' && certAfterIssue?.emailAttempts === 0 && !certAfterIssue?.emailedAt, { s: certAfterIssue?.emailStatus, a: certAfterIssue?.emailAttempts });

  const adm = new Client();
  const admPin = 'CertE2E#Admin-2027';
  const tmpAdmin = await prisma.admin.create({ data: { name: 'cert-e2e-admin', role: 'ADMIN', pinHash: await argon2.hash(admPin, { type: argon2.argon2id }) } });
  tempAdminId = tmpAdmin.id;
  const admLogin = await adm.post('/portal/login', { pin: admPin });
  check('temporary ADMIN can sign in to the portal', admLogin.status === 200 && admLogin.data.admin.role === 'ADMIN', admLogin.data?.admin);

  const mailNoCfg = await adm.post(`/portal/certificates/${certRowDb!.id}/email`, {});
  check('manual send without SMTP config → 400 EMAIL_NOT_CONFIGURED (no crash, no attempt burned)', mailNoCfg.status === 400 && mailNoCfg.data.code === 'EMAIL_NOT_CONFIGURED', { s: mailNoCfg.status, c: mailNoCfg.data?.code });
  await prisma.certificate.update({ where: { id: certRowDb!.id }, data: { emailStatus: 'FAILED', emailAttempts: 5, emailLastError: 'simulated previous failures' } });
  const mailLimit = await adm.post(`/portal/certificates/${certRowDb!.id}/email`, {});
  check('retry limit stops further sends (400 EMAIL_RETRY_LIMIT after 5 attempts)', mailLimit.status === 400 && mailLimit.data.code === 'EMAIL_RETRY_LIMIT', { s: mailLimit.status, c: mailLimit.data?.code });
  await prisma.certificate.update({ where: { id: certRowDb!.id }, data: { emailStatus: 'SKIPPED', emailAttempts: 0, emailLastError: 'SMTP is not configured on the API host' } });
  const detailMail = await adm.get(`/portal/certificates/${certRowDb!.id}`);
  check('admin detail reports email delivery status', detailMail.status === 200 && detailMail.data.emailStatus === 'SKIPPED' && typeof detailMail.data.emailAttempts === 'number', { s: detailMail.data?.emailStatus, a: detailMail.data?.emailAttempts });

  // ── E. admin authorization + revoke / reinstate ─────────────────────────────────────────────
  console.log('— admin certificate management —');
  const studentRevoke = await A.c.post(`/portal/certificates/${certRowDb!.id}/revoke`, { reason: 'student should not revoke' });
  check('student cannot revoke a certificate via the admin API', studentRevoke.status === 401, studentRevoke.status);
  const studentAdminList = await A.c.get('/portal/certificates');
  check('student cannot list admin certificates', studentAdminList.status === 401, studentAdminList.status);
  const studentIssueTry = await A.c.post('/certificates', { userId: A.id, scope: 'python' });
  check('there is no student endpoint to create a certificate (POST /certificates → 404)', studentIssueTry.status === 404, studentIssueTry.status);
  const studentEmailTry = await A.c.post(`/portal/certificates/${certRowDb!.id}/email`, {});
  check('student cannot trigger certificate email through the admin API', studentEmailTry.status === 401, studentEmailTry.status);

  const list = await adm.get(`/portal/certificates?q=${encodeURIComponent(cert.code)}`);
  check('admin can search issued certificates', list.status === 200 && list.data.total >= 1 && list.data.rows[0].code === cert.code, list.data?.total);
  const stats = await adm.get('/portal/certificates/stats');
  check('admin certificate stats returned', stats.status === 200 && stats.data.total >= 1 && typeof stats.data.valid === 'number' && typeof stats.data.revoked === 'number', stats.data);
  const detail = await adm.get(`/portal/certificates/${certRowDb!.id}`);
  check('admin detail shows immutable ISSUED event', detail.status === 200 && detail.data.events.some((e: any) => e.action === 'ISSUED') && detail.data.student.email === A.email);

  const noCsrf = await adm.req('POST', `/portal/certificates/${certRowDb!.id}/revoke`, { reason: 'x' }, { csrf: false });
  check('revoke without CSRF token is rejected (403 ADMIN_CSRF_INVALID)', noCsrf.status === 403 && noCsrf.data.code === 'ADMIN_CSRF_INVALID', noCsrf.data?.code);
  const noReason = await adm.post(`/portal/certificates/${certRowDb!.id}/revoke`, { reason: '' });
  check('revoke requires a reason (400 REASON_REQUIRED)', noReason.status === 400 && noReason.data.code === 'REASON_REQUIRED', noReason.data?.code);
  const rev = await adm.post(`/portal/certificates/${certRowDb!.id}/revoke`, { reason: 'Issued during an E2E test — revoke check' });
  check('admin revokes with reason → status REVOKED', rev.status === 200 && rev.data.status === 'REVOKED' && rev.data.revokedReason.includes('E2E'), rev.data?.status);

  const vRev = await pub.get(`/verify/${cert.code}`);
  check('revoked certificate shows REVOKED publicly and hides personal data', vRev.data.valid === false && vRev.data.status === 'REVOKED' && !!vRev.data.revokedAt && !vRev.data.recipientName && !vRev.text.includes('Cert E2E a'), vRev.data);
  const pdfRev = await fetch(`${API}/verify/${cert.code}/pdf`);
  check('PDF download is unavailable for a revoked certificate (404)', pdfRev.status === 404, pdfRev.status);
  const certsA2 = await A.c.get('/certificates');
  check('student list shows the certificate as REVOKED without a PDF link', certsA2.data[0].status === 'REVOKED' && certsA2.data[0].pdfUrl === null, certsA2.data[0]);

  const rein = await adm.post(`/portal/certificates/${certRowDb!.id}/reinstate`, { reason: 'E2E check complete — reinstate' });
  check('admin reinstates with reason → status VALID', rein.status === 200 && rein.data.status === 'VALID', rein.data?.status);
  const vRein = await pub.get(`/verify/${cert.code}`);
  check('reinstated certificate verifies as VALID again', vRein.data.valid === true && vRein.data.status === 'VALID', vRein.data?.status);
  const detail2 = await adm.get(`/portal/certificates/${certRowDb!.id}`);
  const actions = detail2.data.events.map((e: any) => e.action);
  check('event history keeps ISSUED → REVOKED → REINSTATED with actors (immutable trail)', actions.includes('ISSUED') && actions.includes('REVOKED') && actions.includes('REINSTATED') && detail2.data.events.find((e: any) => e.action === 'REVOKED').actorName === 'cert-e2e-admin', actions);
  const auditCount = await prisma.adminAuditLog.count({ where: { action: { in: ['certificate.revoked', 'certificate.reinstated'] }, target: cert.code } });
  check('admin audit log recorded revoke + reinstate', auditCount >= 2, auditCount);
  const auditOwnerOnly = await adm.get('/portal/audit');
  check('non-owner admin cannot read the owner audit log (403 OWNER_ONLY)', auditOwnerOnly.status === 403, auditOwnerOnly.status);
  const delAttempt = await adm.req('DELETE', `/portal/certificates/${certRowDb!.id}`);
  check('certificates cannot be deleted through the API (no DELETE route)', delAttempt.status === 404 || delAttempt.status === 405, delAttempt.status);

  // ── F. attempt limits and server-side expiry ────────────────────────────────────────────────
  console.log('— attempt limits / expiry —');
  const C = await registerStudent('c');
  await seedCurriculum(C.id, ['python']);
  for (let i = 0; i < 3; i++) {
    const s = await C.c.post('/exams/final-python/start');
    await C.c.post('/exams/final-python/submit', { attemptId: s.data.attemptId, answers: answersFor('final-python', 'wrong') });
  }
  const detC = await C.c.get('/exams/final-python');
  check('after maxAttempts failures: ATTEMPTS_EXHAUSTED, 0 left', detC.data.eligibility.attemptsLeft === 0 && detC.data.eligibility.reasons.includes('ATTEMPTS_EXHAUSTED'), detC.data?.eligibility);
  const startC = await C.c.post('/exams/final-python/start');
  check('fourth attempt is rejected (403 EXAM_ATTEMPTS_EXHAUSTED)', startC.status === 403 && startC.data.code === 'EXAM_ATTEMPTS_EXHAUSTED', { s: startC.status, c: startC.data?.code });
  check('three failed attempts produced no certificate', (await prisma.certificate.count({ where: { userId: C.id } })) === 0);

  const D = await registerStudent('d');
  await seedCurriculum(D.id, ['python']);
  const sD = await D.c.post('/exams/final-python/start');
  await prisma.finalExamAttempt.update({ where: { id: sD.data.attemptId }, data: { expiresAt: new Date(Date.now() - 60000) } });
  const expD = await D.c.post('/exams/final-python/submit', { attemptId: sD.data.attemptId, answers: answersFor('final-python', 'correct') });
  const attemptD = await prisma.finalExamAttempt.findUnique({ where: { id: sD.data.attemptId } });
  check('submission after the server deadline is refused (409 EXAM_EXPIRED), attempt closed', expD.status === 409 && expD.data.code === 'EXAM_EXPIRED' && attemptD?.status === 'EXPIRED' && attemptD?.passed === false, { s: expD.status, st: attemptD?.status });
  check('expired attempt issued no certificate', (await prisma.certificate.count({ where: { userId: D.id } })) === 0);

  // ── G. all five language-track finals passed FOR REAL by one student, then the DSA final ────
  console.log('— real exams in Python, C, C++, Java, JavaScript → real certificates → DSA final —');
  const E = await registerStudent('e');
  const allLangs = await langs();
  await seedCurriculum(E.id, allLangs);
  const trackSlugs = ['final-python', 'final-c', 'final-cpp', 'final-java', 'final-javascript'];
  for (const slug of trackSlugs) {
    const s = await E.c.post(`/exams/${slug}/start`);
    if (s.status !== 201) { check(`${slug}: started`, false, s.data); continue; }
    const sub = await E.c.post(`/exams/${slug}/submit`, { attemptId: s.data.attemptId, answers: answersFor(slug, 'correct') });
    const coding = (sub.data?.breakdown || []).filter((b: any) => b.kind === 'CODING');
    check(`${slug}: passed for real — coding judged in ${exam(slug).languageKey} (${coding.map((b: any) => `${b.passedTests}/${b.totalTests}`).join(', ')}) and certificate issued`, sub.data?.passed === true && coding.length > 0 && coding.every((b: any) => b.verdict === 'CORRECT') && sub.data?.certificate?.created === true && sub.data?.certificate?.status === 'VALID', { p: sub.data?.percent, bad: (sub.data?.breakdown || []).filter((b: any) => b.verdict !== 'CORRECT'), cert: sub.data?.certificate });
    if (sub.data?.certificate?.code) {
      issuedCertCodes.push(sub.data.certificate.code);
      const pv = await pub.get(`/verify/${sub.data.certificate.code}`);
      check(`${slug}: public verification VALID for the earned certificate`, pv.data.valid === true && /Final Examination/.test(pv.data.courseTitle), pv.data?.status);
    }
  }
  const certsE = await E.c.get('/certificates');
  check('student E holds exactly 5 real TRACK certificates (one per language)', certsE.data.length === 5 && certsE.data.every((c: any) => c.type === 'TRACK'), certsE.data?.map((c: any) => `${c.scope}:${c.type}`));
  const realCerts = await prisma.certificate.count({ where: { userId: E.id } });
  check('all 5 track certificates are persisted rows issued by the exam engine', realCerts === 5, realCerts);

  const detDsa = await E.c.get('/exams/final-dsa');
  check('DSA final: eligible now that all five track certificates were really earned', detDsa.data.eligibility.eligible === true, detDsa.data?.eligibility);
  const sE = await E.c.post('/exams/final-dsa/start');
  const passE = await E.c.post('/exams/final-dsa/submit', { attemptId: sE.data.attemptId, answers: answersFor('final-dsa', 'correct', { language: 'python' }) });
  check('DSA final passed with three judged coding tasks in the chosen language', passE.data.passed === true && passE.data.breakdown.filter((b: any) => b.kind === 'CODING').every((b: any) => b.verdict === 'CORRECT'), { p: passE.data?.percent, bad: passE.data?.breakdown?.filter((b: any) => b.verdict !== 'CORRECT') });
  const dsaCert = passE.data.certificate;
  if (dsaCert?.code) issuedCertCodes.push(dsaCert.code);
  const vDsa = await pub.get(`/verify/${dsaCert.code}`);
  check('DSA certificate is a separate type/scope and verifies', vDsa.data.valid === true && vDsa.data.type === 'DSA' && vDsa.data.scope === 'DSA' && /DSA MONSTER Final/.test(vDsa.data.courseTitle), vDsa.data);
  const certsE2 = await E.c.get('/certificates');
  check('student E holds 6 certificates: 5 TRACK + 1 DSA', certsE2.data.length === 6 && certsE2.data.filter((c: any) => c.type === 'DSA').length === 1, certsE2.data?.length);
  check('DSA certificate PDF generated and valid', (await fetch(`${API}/verify/${dsaCert.code}/pdf`)).status === 200);
  const emailStates = await prisma.certificate.findMany({ where: { userId: E.id }, select: { emailStatus: true } });
  check('all real certificates recorded SKIPPED email status (SMTP unset) without blocking issuance', emailStates.every((c) => c.emailStatus === 'SKIPPED') && emailStates.length === 6, emailStates);

  // ── H. exam-path negative verdicts: broken code loses the coding points and fails the exam ──
  console.log('— exam-path compile/runtime errors —');
  const F = await registerStudent('f');
  await seedCurriculum(F.id, ['c']);
  const sF = await F.c.post('/exams/final-c/start');
  const subF = await F.c.post('/exams/final-c/submit', { attemptId: sF.data.attemptId, answers: answersFor('final-c', 'wrong', { coding: 'compile' }) });
  const codF = (subF.data?.breakdown || []).filter((b: any) => b.kind === 'CODING');
  check('[c] compiling is impossible → coding awarded 0, exam not passed, no certificate', subF.data?.passed === false && codF.length === 2 && codF.every((b: any) => b.verdict === 'WRONG' && b.awarded === 0 && b.totalTests > 0) && subF.data?.certificate === null, { p: subF.data?.percent, codF });
  check('[c] failed exam created no certificate row', (await prisma.certificate.count({ where: { userId: F.id } })) === 0);

  const G = await registerStudent('g');
  await seedCurriculum(G.id, ['javascript']);
  const sG = await G.c.post('/exams/final-javascript/start');
  const subG = await G.c.post('/exams/final-javascript/submit', { attemptId: sG.data.attemptId, answers: answersFor('final-javascript', 'wrong', { coding: 'runtime' }) });
  const codG = (subG.data?.breakdown || []).filter((b: any) => b.kind === 'CODING');
  check('[javascript] runtime crash → coding WRONG with RUNTIME_ERROR status, exam not passed', subG.data?.passed === false && codG.length === 2 && codG.every((b: any) => b.verdict === 'WRONG' && b.awarded === 0 && b.status === 'RUNTIME_ERROR'), { p: subG.data?.percent, codG });
  check('[javascript] failed exam created no certificate row', (await prisma.certificate.count({ where: { userId: G.id } })) === 0);

  // ── I. admin exam editor: create / validate / publish / edit / unpublish / archive / restore ─
  console.log('— admin exam editor —');
  const sTryList = await A.c.get('/portal/final-exams');
  check('student cannot list exam definitions through the admin API (401)', sTryList.status === 401, sTryList.status);
  const sTryCreate = await A.c.post('/portal/final-exams', { slug: 'student-made', kind: 'DSA', title: 'x' });
  check('student cannot create exam definitions (401)', sTryCreate.status === 401, sTryCreate.status);

  const all = await adm.get('/portal/final-exams');
  check('admin lists final exam definitions with status and counts', all.status === 200 && all.data.length >= 6 && all.data.every((e: any) => ['PUBLISHED', 'DRAFT', 'ARCHIVED'].includes(e.status) && typeof e.questionCount === 'number' && typeof e.totalPoints === 'number'), all.data?.length);

  const badCreate = await adm.post('/portal/final-exams', { slug: 'Bad Slug!', kind: 'TRACK', title: '', durationMin: 2, passPercent: 150, maxAttempts: 99, questions: [{ kind: 'MCQ', prompt: 'q', options: ['a'], answer: '5' }, { kind: 'OUTPUT', prompt: 'q2', answer: '' }, { kind: 'CODING', prompt: 'code', language: 'rust', arenaProblemSlug: 'nope' }] });
  check('invalid exam definition rejected with per-field validation errors (400)', badCreate.status === 400 && badCreate.data.code === 'EXAM_VALIDATION_FAILED' && badCreate.data.errors.length >= 6, { s: badCreate.status, errs: badCreate.data?.errors?.slice(0, 12) });

  const e2eSlug = `e2e-admin-exam-${stamp}`;
  const draft = await adm.post('/portal/final-exams', {
    slug: e2eSlug, kind: 'TRACK', languageKey: 'python', scope: 'python', title: 'E2E Admin Exam', description: 'Created by the automated admin-editor test.', durationMin: 20, passPercent: 60, maxAttempts: 2,
    requiresTopicsOf: 'python', published: false,
    questions: [
      { kind: 'MCQ', prompt: 'Which keyword prints in Python?', options: ['echo', 'print'], answer: '1', points: 1, explanation: 'print() is the built-in.' },
      { kind: 'OUTPUT', prompt: 'What does print(3 + 4) output?', answer: '7', points: 2 },
      { kind: 'CODING', prompt: 'Read n and n integers, print the largest.', language: 'python', arenaProblemSlug: 'arena-max-in-array', points: 6 },
    ],
  });
  check('admin creates a draft exam with MCQ + OUTPUT + CODING questions (201 DRAFT)', draft.status === 201 && draft.data.status === 'DRAFT' && draft.data.questions.length === 3, { s: draft.status, d: draft.data?.status, err: draft.data?.errors });
  if (draft.data?.id) createdExamIds.push(draft.data.id);
  const examId = draft.data?.id;

  const detAdmin = await adm.get(`/portal/final-exams/${examId}`);
  check('admin detail shows answers and arena problem for editing (admin only)', detAdmin.status === 200 && detAdmin.data.questions.find((q: any) => q.kind === 'MCQ').answer === '1' && detAdmin.data.questions.find((q: any) => q.kind === 'CODING').arenaProblemSlug === 'arena-max-in-array');

  const pubDraft = await adm.post(`/portal/final-exams/${examId}/publish`, {});
  check('admin publishes the draft (200 PUBLISHED)', pubDraft.status === 200 && pubDraft.data.status === 'PUBLISHED', { s: pubDraft.status, d: pubDraft.data?.status });

  const stuList = await A.c.get('/exams');
  check('published admin exam appears in the student exam list', stuList.data.some((e: any) => e.slug === e2eSlug));
  const stuDet = await A.c.get(`/exams/${e2eSlug}`);
  check('student payload for the admin exam never contains answers or explanations', stuDet.status === 200 && stuDet.data.questions.every((q: any) => !('answer' in q) && !('explanation' in q)), stuDet.data?.questions?.map((q: any) => Object.keys(q)));

  const shortQs = [
    { kind: 'MCQ', prompt: 'Which keyword prints in Python?', options: ['echo', 'print'], answer: '1', points: 1 },
    { kind: 'OUTPUT', prompt: 'What does print(3 + 4) output?', answer: '7', points: 2 },
  ];
  const tooShort = await adm.req('PATCH', `/portal/final-exams/${examId}`, { questions: shortQs });
  check('update with fewer than 3 questions is rejected (422 EXAM_INVALID)', tooShort.status === 422 && tooShort.data.code === 'EXAM_INVALID' && tooShort.data.errors.some((e: string) => /At least 3 questions/.test(e)), { s: tooShort.status, e: tooShort.data?.errors });
  const noCoding = await adm.req('PATCH', `/portal/final-exams/${examId}`, { questions: [shortQs[0], shortQs[1], { kind: 'DEBUG', prompt: 'fix', answer: 'x', points: 2 }] });
  check('publishing without any CODING question is rejected (coding ability required)', noCoding.status === 422 && noCoding.data.code === 'EXAM_INVALID' && noCoding.data.errors.some((e: string) => /CODING/.test(e)), { s: noCoding.status, e: noCoding.data?.errors });

  const edited = await adm.req('PATCH', `/portal/final-exams/${examId}`, { title: 'E2E Admin Exam (edited)', passPercent: 65, questions: [
    { kind: 'MCQ', prompt: 'Which keyword prints in Python? (edited)', options: ['echo', 'print', 'write'], answer: '1', points: 1, explanation: 'print() is the built-in.' },
    { kind: 'OUTPUT', prompt: 'What does print(3 + 4) output?', answer: '7', points: 2 },
    { kind: 'CODING', prompt: 'Read n and n integers, print the largest.', language: 'python', arenaProblemSlug: 'arena-max-in-array', points: 6 },
  ] });
  check('admin edits title, pass mark and questions (200, 3 questions)', edited.status === 200 && edited.data.title === 'E2E Admin Exam (edited)' && edited.data.passPercent === 65 && edited.data.questions.length === 3 && /edited/.test(edited.data.questions[0].prompt), { s: edited.status, e: edited.data?.errors });

  const sAe = await A.c.post(`/exams/${e2eSlug}/start`);
  const subAe = await A.c.post(`/exams/${e2eSlug}/submit`, { attemptId: sAe.data.attemptId, answers: [
    { questionId: edited.data.questions[0].id, answer: '1' },
    { questionId: edited.data.questions[1].id, answer: '7' },
    { questionId: edited.data.questions[2].id, language: 'python', sourceCode: solutionFor('arena-max-in-array', 'python') },
  ] });
  check('edited exam is gradable: student passes it and existing python certificate is reused (no duplicate)', subAe.data?.passed === true && subAe.data?.certificate?.created === false && subAe.data?.certificate?.code === cert.code, { p: subAe.data?.percent, c: subAe.data?.certificate });
  check('still exactly one python certificate for the student after passing a second exam with the same scope', (await prisma.certificate.count({ where: { userId: A.id } })) === 1);

  const unpub = await adm.post(`/portal/final-exams/${examId}/unpublish`, {});
  check('unpublish works (200 DRAFT)', unpub.status === 200 && unpub.data.status === 'DRAFT', unpub.data?.status);
  const stuGone = await A.c.get(`/exams/${e2eSlug}`);
  check('unpublished exam disappears from the student API (404)', stuGone.status === 404, stuGone.status);
  const arch = await adm.post(`/portal/final-exams/${examId}/archive`, {});
  check('archive works (200 ARCHIVED)', arch.status === 200 && arch.data.status === 'ARCHIVED' && !!arch.data.archivedAt, arch.data?.status);
  const pubArch = await adm.post(`/portal/final-exams/${examId}/publish`, {});
  check('archived exam cannot be published until restored (409 EXAM_ARCHIVED)', pubArch.status === 409 && pubArch.data.code === 'EXAM_ARCHIVED', { s: pubArch.status, c: pubArch.data?.code });
  const rest = await adm.post(`/portal/final-exams/${examId}/restore`, {});
  check('restore brings it back as a DRAFT (200)', rest.status === 200 && rest.data.status === 'DRAFT' && !rest.data.archivedAt, rest.data?.status);
  const examAudits = await prisma.adminAuditLog.groupBy({ by: ['action'], where: { target: e2eSlug }, _count: { _all: true } });
  const actionsSeen = new Set(examAudits.map((a) => a.action));
  check('audit history records create/update/publish/unpublish/archive/restore', ['exam.created', 'exam.updated', 'exam.published', 'exam.unpublished', 'exam.archived', 'exam.restored'].every((a) => actionsSeen.has(a)), [...actionsSeen]);

  // ── J. owner + data preservation ────────────────────────────────────────────────────────────
  const ownerAfter = await prisma.admin.count({ where: { role: 'OWNER', active: true } });
  check('owner account still present after admin certificate operations', ownerAfter === ownerBefore && ownerAfter >= 1, { before: ownerBefore, after: ownerAfter });
  const auditAfter = await prisma.adminAuditLog.count();
  check('existing audit records preserved (count grew, never shrank)', auditAfter >= auditBefore, { before: auditBefore, after: auditAfter });
}

async function cleanup() {
  try {
    for (const id of createdExamIds) {
      await prisma.finalExamAttempt.deleteMany({ where: { examId: id } }).catch(() => {});
      await prisma.finalExam.delete({ where: { id } }).catch(() => {});
    }
    if (tempAdminId) {
      await prisma.adminSession.deleteMany({ where: { adminId: tempAdminId } });
      await prisma.admin.delete({ where: { id: tempAdminId } }).catch(() => {});
    }
    for (const id of createdUserIds) await prisma.user.delete({ where: { id } }).catch(() => {});
    for (const code of issuedCertCodes) {
      const f = join(API_DIR, 'storage', 'certificates', `${code}.pdf`);
      if (existsSync(f)) try { unlinkSync(f); } catch { /* ignore */ }
    }
  } catch (e) { console.log('cleanup note:', (e as Error).message); }
}

main()
  .catch((e) => { console.error('E2E crashed:', e?.response?.data || e?.message || e); fails.push('crash'); })
  .finally(async () => {
    await cleanup();
    await prisma.$disconnect();
    console.log(`\nG2 certificates E2E: ${pass} passed, ${fails.length} failed`);
    if (fails.length) process.exit(1);
  });
