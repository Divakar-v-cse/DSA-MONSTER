/**
 * G2 — Final exam, certificate issuance, public verification and admin management E2E.
 *   npx tsx scripts/e2e-certificates.ts
 *
 * Runs against the live API + web + PostgreSQL. Creates throwaway students (c__e2e_*), seeds their
 * curriculum fixtures directly in the DB (test fixture only), takes the real final exams through the
 * API (coding answers are judged by the real sandbox), and cleans everything up (students cascade,
 * temp admin removed, test PDFs deleted). Never touches the real owner except to assert it is intact.
 */
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { existsSync, readdirSync, unlinkSync } from 'fs';
import { join } from 'path';
import { createRequire } from 'module';
import { FINAL_EXAMS } from '../apps/api/prisma/data/final-exams';
import { ARENA_PROBLEMS } from '../apps/api/src/arena/arena-bank';
import { databaseUrl, API_DIR } from './db-utils';

const requirec = createRequire(import.meta.url);
const jsQR = requirec('jsqr');
const { PNG } = requirec('pngjs');

const API = 'http://127.0.0.1:4000/api/v1';
const WEB = 'http://127.0.0.1:3000';
const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });

let pass = 0;
const fails: string[] = [];
function check(name: string, ok: boolean, extra?: unknown) {
  if (ok) pass++;
  else fails.push(name);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : ''}`);
}

class Client {
  cookies = new Map<string, string>();
  async req(method: string, path: string, body?: any, opts: { csrf?: boolean } = {}) {
    const headers: any = {};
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

/** Test fixture: mark every published topic of the given languages as completed for the user. */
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

/** Test fixture: seed already-earned TRACK certificates so the DSA final's "all track certificates" prerequisite can be exercised. */
async function seedTrackCertificates(userId: string, name: string) {
  for (const [li, k] of (await langs()).entries()) {
    const code = `DSA-2026-${String(li + 1)}${k.slice(0, 3).toUpperCase()}${stamp.slice(-4).toUpperCase()}`;
    const cert = await prisma.certificate.create({
      data: { code, userId, scope: k, type: 'TRACK', languageKey: k, courseTitle: `Fixture ${k} Track Final Examination`, recipientName: name, examSlug: `final-${k}`, scorePercent: 80, pdfPath: null },
    });
    await prisma.certificateEvent.create({ data: { certificateId: cert.id, action: 'ISSUED', actorType: 'SYSTEM', actorName: 'e2e fixture' } });
    issuedCertCodes.push(code);
  }
}

const exam = (slug: string) => {
  const e = FINAL_EXAMS.find((x) => x.slug === slug);
  if (!e) throw new Error('missing exam ' + slug);
  return e;
};

function answersFor(slug: string, mode: 'correct' | 'wrong', language: 'python' = 'python') {
  const e = exam(slug);
  return e.questions.map((q, i) => {
    const questionId = `feq--${slug}--${i}`;
    if (q.kind === 'MCQ') return { questionId, answer: mode === 'correct' ? q.answer : String((Number(q.answer) + 1) % (q.options?.length || 2)) };
    if (q.kind === 'OUTPUT' || q.kind === 'DEBUG') return { questionId, answer: mode === 'correct' ? q.answer : 'definitely-wrong' };
    const p = ARENA_PROBLEMS.find((x) => x.slug === q.arenaProblemSlug)!;
    const lang = q.language === 'any' ? language : q.language!;
    return { questionId, language: lang, sourceCode: mode === 'correct' ? p.solution : 'print(-999999)' };
  });
}

async function main() {
  const ownerBefore = await prisma.admin.count({ where: { role: 'OWNER', active: true } });
  check('owner admin exists before the run (untouched by tests)', ownerBefore >= 1, ownerBefore);
  const auditBefore = await prisma.adminAuditLog.count();

  // ── 1. eligible vs ineligible ──────────────────────────────────────────────────────────────
  console.log('— eligibility —');
  const A = await registerStudent('a');
  const seeded = await seedCurriculum(A.id, ['python']);
  check('fixture: python curriculum completed for student A', seeded > 0, seeded);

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

  // ── 2. failed attempt issues nothing ───────────────────────────────────────────────────────
  console.log('— failed attempt —');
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

  // ── 3. pass → certificate issued ───────────────────────────────────────────────────────────
  console.log('— pass and issuance —');
  const startA2 = await A.c.post('/exams/final-python/start');
  const passA = await A.c.post('/exams/final-python/submit', { attemptId: startA2.data.attemptId, answers: answersFor('final-python', 'correct') });
  check('correct submission passes the exam', passA.status === 201 && passA.data.passed === true && passA.data.percent >= 70, { p: passA.data?.percent, b: passA.data?.breakdown?.filter((b: any) => b.verdict !== 'CORRECT') });
  check('coding answers were judged by the sandbox (passedTests = totalTests)', passA.data.breakdown.filter((b: any) => b.kind === 'CODING').every((b: any) => b.verdict === 'CORRECT' && b.passedTests === b.totalTests && b.totalTests > 0), passA.data.breakdown.filter((b: any) => b.kind === 'CODING'));
  const cert = passA.data.certificate;
  check('certificate issued with DSA-YYYY-XXXXXXXX code', !!cert && /^DSA-\d{4}-[A-Z0-9]{8}$/.test(cert.code) && cert.created === true && cert.status === 'VALID', cert);
  if (cert?.code) issuedCertCodes.push(cert.code);
  const certsA1 = await A.c.get('/certificates');
  check('student certificate list contains it', certsA1.data.length === 1 && certsA1.data[0].code === cert.code && certsA1.data[0].pdfUrl);

  // ── 4. duplicate issuance prevented ────────────────────────────────────────────────────────
  console.log('— duplicate prevention —');
  const detA2 = await A.c.get('/exams/final-python');
  check('eligibility now reports passed + certificate', detA2.data.eligibility.passed === true && detA2.data.eligibility.certificate?.code === cert.code);
  const startAgain = await A.c.post('/exams/final-python/start');
  check('a passed student cannot start the exam again (409 EXAM_ALREADY_PASSED)', startAgain.status === 409 && startAgain.data.code === 'EXAM_ALREADY_PASSED', startAgain.data?.code);
  const countA = await prisma.certificate.count({ where: { userId: A.id } });
  check('exactly one certificate row exists for the student despite the retry', countA === 1, countA);

  // ── 5. public verification ─────────────────────────────────────────────────────────────────
  console.log('— public verification —');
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

  // ── 6. QR code points to the verification page ─────────────────────────────────────────────
  const qrRes = await fetch(`${API}/verify/${cert.code}/qr`);
  const qrBuf = Buffer.from(await qrRes.arrayBuffer());
  const png = PNG.sync.read(qrBuf);
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  const qrUrl = String(decoded?.data ?? '').trim();
  check('QR code decodes to the exact public verification URL', qrRes.status === 200 && qrUrl === v.data.verificationUrl && qrUrl.endsWith('/verify/' + cert.code), { qrUrl, exp: v.data.verificationUrl });

  // ── 7. admin authorization + revoke/reinstate ──────────────────────────────────────────────
  console.log('— admin management —');
  const certRow = await prisma.certificate.findUnique({ where: { code: cert.code } });
  const studentRevoke = await A.c.post(`/portal/certificates/${certRow!.id}/revoke`, { reason: 'student should not revoke' });
  check('student cannot revoke a certificate via the admin API', studentRevoke.status === 401, studentRevoke.status);
  const studentAdminList = await A.c.get('/portal/certificates');
  check('student cannot list admin certificates', studentAdminList.status === 401, studentAdminList.status);

  const adm = new Client();
  const admPin = 'CertE2E#Admin-2027';
  const tmpAdmin = await prisma.admin.create({ data: { name: 'cert-e2e-admin', role: 'ADMIN', pinHash: await argon2.hash(admPin, { type: argon2.argon2id }) } });
  tempAdminId = tmpAdmin.id;
  const admLogin = await adm.post('/portal/login', { pin: admPin });
  check('temporary ADMIN can sign in to the portal', admLogin.status === 200 && admLogin.data.admin.role === 'ADMIN', admLogin.data?.admin);
  const list = await adm.get(`/portal/certificates?q=${encodeURIComponent(cert.code)}`);
  check('admin can search issued certificates', list.status === 200 && list.data.total >= 1 && list.data.rows[0].code === cert.code, list.data?.total);
  const stats = await adm.get('/portal/certificates/stats');
  check('admin certificate stats returned', stats.status === 200 && stats.data.total >= 1 && typeof stats.data.valid === 'number' && typeof stats.data.revoked === 'number', stats.data);
  const detail = await adm.get(`/portal/certificates/${certRow!.id}`);
  check('admin detail shows immutable ISSUED event', detail.status === 200 && detail.data.events.some((e: any) => e.action === 'ISSUED') && detail.data.student.email === A.email);

  const noCsrf = await adm.req('POST', `/portal/certificates/${certRow!.id}/revoke`, { reason: 'x' }, { csrf: false });
  check('revoke without CSRF token is rejected (403 ADMIN_CSRF_INVALID)', noCsrf.status === 403 && noCsrf.data.code === 'ADMIN_CSRF_INVALID', noCsrf.data?.code);
  const noReason = await adm.post(`/portal/certificates/${certRow!.id}/revoke`, { reason: '' });
  check('revoke requires a reason (400 REASON_REQUIRED)', noReason.status === 400 && noReason.data.code === 'REASON_REQUIRED', noReason.data?.code);
  const rev = await adm.post(`/portal/certificates/${certRow!.id}/revoke`, { reason: 'Issued during an E2E test — revoke check' });
  check('admin revokes with reason → status REVOKED', rev.status === 200 && rev.data.status === 'REVOKED' && rev.data.revokedReason.includes('E2E'), rev.data?.status);

  const vRev = await pub.get(`/verify/${cert.code}`);
  check('revoked certificate shows REVOKED publicly and hides personal data', vRev.data.valid === false && vRev.data.status === 'REVOKED' && !!vRev.data.revokedAt && !vRev.data.recipientName && !vRev.text.includes('Cert E2E a'), vRev.data);
  const pdfRev = await fetch(`${API}/verify/${cert.code}/pdf`);
  check('PDF download is unavailable for a revoked certificate (404)', pdfRev.status === 404, pdfRev.status);
  const certsA2 = await A.c.get('/certificates');
  check('student list shows the certificate as REVOKED without a PDF link', certsA2.data[0].status === 'REVOKED' && certsA2.data[0].pdfUrl === null, certsA2.data[0]);

  const rein = await adm.post(`/portal/certificates/${certRow!.id}/reinstate`, { reason: 'E2E check complete — reinstate' });
  check('admin reinstates with reason → status VALID', rein.status === 200 && rein.data.status === 'VALID', rein.data?.status);
  const vRein = await pub.get(`/verify/${cert.code}`);
  check('reinstated certificate verifies as VALID again', vRein.data.valid === true && vRein.data.status === 'VALID', vRein.data?.status);
  const detail2 = await adm.get(`/portal/certificates/${certRow!.id}`);
  const actions = detail2.data.events.map((e: any) => e.action);
  check('event history keeps ISSUED → REVOKED → REINSTATED with actors (immutable trail)', actions.includes('ISSUED') && actions.includes('REVOKED') && actions.includes('REINSTATED') && detail2.data.events.find((e: any) => e.action === 'REVOKED').actorName === 'cert-e2e-admin', actions);
  const auditCount = await prisma.adminAuditLog.count({ where: { action: { in: ['certificate.revoked', 'certificate.reinstated'] }, target: cert.code } });
  check('admin audit log recorded revoke + reinstate', auditCount >= 2, auditCount);
  const auditOwnerOnly = await adm.get('/portal/audit');
  check('non-owner admin cannot read the owner audit log (403 OWNER_ONLY)', auditOwnerOnly.status === 403, auditOwnerOnly.status);
  const delAttempt = await adm.req('DELETE', `/portal/certificates/${certRow!.id}`);
  check('certificates cannot be deleted through the API (no DELETE route)', delAttempt.status === 404 || delAttempt.status === 405, delAttempt.status);

  // ── 8. attempt limits ──────────────────────────────────────────────────────────────────────
  console.log('— attempt limits —');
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
  const certC = await prisma.certificate.count({ where: { userId: C.id } });
  check('three failed attempts produced no certificate', certC === 0, certC);

  // ── 9. server-side time limit ──────────────────────────────────────────────────────────────
  console.log('— expiry —');
  const D = await registerStudent('d');
  await seedCurriculum(D.id, ['python']);
  const sD = await D.c.post('/exams/final-python/start');
  await prisma.finalExamAttempt.update({ where: { id: sD.data.attemptId }, data: { expiresAt: new Date(Date.now() - 60000) } });
  const expD = await D.c.post('/exams/final-python/submit', { attemptId: sD.data.attemptId, answers: answersFor('final-python', 'correct') });
  const attemptD = await prisma.finalExamAttempt.findUnique({ where: { id: sD.data.attemptId } });
  check('submission after the server deadline is refused (409 EXAM_EXPIRED), attempt closed', expD.status === 409 && expD.data.code === 'EXAM_EXPIRED' && attemptD?.status === 'EXPIRED' && attemptD?.passed === false, { s: expD.status, st: attemptD?.status });
  check('expired attempt issued no certificate', (await prisma.certificate.count({ where: { userId: D.id } })) === 0);

  // ── 10. separate DSA certificate (all tracks + all track certificates) ──────────────────────
  console.log('— DSA final —');
  const E = await registerStudent('e');
  const allLangs = await langs();
  await seedCurriculum(E.id, allLangs);
  const detDsa0 = await E.c.get('/exams/final-dsa');
  check('DSA final: curriculum complete but track certificates missing → not eligible', detDsa0.data.eligibility.eligible === false && detDsa0.data.eligibility.reasons.includes('TRACK_CERTIFICATES_MISSING'), detDsa0.data?.eligibility?.reasons);
  await seedTrackCertificates(E.id, 'Cert E2E e');
  const detDsa = await E.c.get('/exams/final-dsa');
  check('DSA final: eligible once all five track certificates are held', detDsa.data.eligibility.eligible === true, detDsa.data?.eligibility);
  const sE = await E.c.post('/exams/final-dsa/start');
  const passE = await E.c.post('/exams/final-dsa/submit', { attemptId: sE.data.attemptId, answers: answersFor('final-dsa', 'correct', 'python') });
  check('DSA final passed with three judged coding tasks in a chosen language', passE.data.passed === true && passE.data.breakdown.filter((b: any) => b.kind === 'CODING').every((b: any) => b.verdict === 'CORRECT'), { p: passE.data?.percent, bad: passE.data?.breakdown?.filter((b: any) => b.verdict !== 'CORRECT') });
  const dsaCert = passE.data.certificate;
  if (dsaCert?.code) issuedCertCodes.push(dsaCert.code);
  const vDsa = await pub.get(`/verify/${dsaCert.code}`);
  check('DSA certificate is a separate type/scope and verifies', vDsa.data.valid === true && vDsa.data.type === 'DSA' && vDsa.data.scope === 'DSA' && /DSA MONSTER Final/.test(vDsa.data.courseTitle), vDsa.data);
  const certsE = await E.c.get('/certificates');
  check('student holds 6 certificates (5 TRACK fixtures + 1 DSA)', certsE.data.length === 6 && certsE.data.some((c: any) => c.type === 'DSA'), certsE.data?.length);
  check('DSA certificate PDF generated and valid', (await fetch(`${API}/verify/${dsaCert.code}/pdf`)).status === 200);

  // ── 11. owner + data preservation ──────────────────────────────────────────────────────────
  const ownerAfter = await prisma.admin.count({ where: { role: 'OWNER', active: true } });
  check('owner account still present after admin certificate operations', ownerAfter === ownerBefore && ownerAfter >= 1, { before: ownerBefore, after: ownerAfter });
  const auditAfter = await prisma.adminAuditLog.count();
  check('existing audit records preserved (count grew, never shrank)', auditAfter >= auditBefore, { before: auditBefore, after: auditAfter });
}

async function cleanup() {
  try {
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
