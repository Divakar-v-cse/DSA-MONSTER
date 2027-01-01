/**
 * Admin Portal end-to-end verification (real HTTP against the running API + web server + real DB).
 *
 * Covers the 12 required checks:
 *  1 student cannot open the admin dashboard          7 admin can change PIN securely
 *  2 student cannot access admin APIs                 8 admin can create and edit lessons
 *  3 correct admin PIN allows login                   9 admin can create and edit Arena problems
 *  4 incorrect PIN is rejected                       10 hidden test cases remain protected
 *  5 repeated failures trigger lockout/rate limiting 11 admin logout works
 *  6 admin session expires correctly                 12 direct URL access without auth is blocked
 * plus CSRF, owner-only management, suspension, settings toggles and audit trail.
 *
 *   npx tsx scripts/e2e-portal.ts
 */
import { readFileSync } from 'fs';
import { PrismaClient } from '@prisma/client';

const API = 'http://127.0.0.1:4000/api/v1';
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`; // per-run client IP: isolates shared (Redis) rate-limit buckets between runs
const WEB = 'http://127.0.0.1:3000';
const env: Record<string, string> = {};
for (const line of readFileSync('apps/api/.env', 'utf8').split(/\r?\n/)) {
  const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
}
const prisma = new PrismaClient({ datasources: { db: { url: env.DATABASE_URL } } });
const SECRET = env.ADMIN_SETUP_SECRET || '';
const OWNER_PIN = 'Monster#Admin2026';
const NEW_PIN = 'Owner#Portal2026x';
const stamp = Date.now().toString(36);

let pass = 0; let fail = 0;
function check(name: string, ok: boolean, info?: any) {
  if (ok) { pass++; console.log(`  PASS  ${name}`); }
  else { fail++; console.log(`  FAIL  ${name}  ${info !== undefined ? JSON.stringify(info).slice(0, 260) : ''}`); }
}

class Client {
  cookies = new Map<string, string>();
  lastSetCookie: string[] = [];
  async req(method: string, path: string, body?: any, opts: { csrf?: boolean; headers?: Record<string, string>; base?: string } = {}) {
    const headers: Record<string, string> = { 'x-forwarded-for': RUN_IP, ...(opts.headers || {}) };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const cookie = [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
    if (cookie) headers.cookie = cookie;
    const mutating = !['GET', 'HEAD'].includes(method);
    if (mutating && opts.csrf !== false) headers['x-admin-csrf'] = this.cookies.get('dsa_admin_csrf') || '';
    const res = await fetch((opts.base || API) + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    this.lastSetCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of this.lastSetCookie) {
      const pair = sc.split(';')[0];
      const i = pair.indexOf('=');
      const k = pair.slice(0, i); const v = pair.slice(i + 1);
      if (!v) this.cookies.delete(k); else this.cookies.set(k, v);
    }
    const text = await res.text();
    let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 300) }; }
    return { status: res.status, data, headers: res.headers };
  }
  get = (p: string) => this.req('GET', p);
  post = (p: string, b: any = {}, o: any = {}) => this.req('POST', p, b, o);
  patch = (p: string, b: any, o: any = {}) => this.req('PATCH', p, b, o);
  put = (p: string, b: any, o: any = {}) => this.req('PUT', p, b, o);
}

async function studentLogin(identifier: string, password: string) {
  const c = new Client();
  const r = await c.req('POST', '/auth/login', { identifier, password });
  return { c, r };
}

async function main() {
  if (!SECRET) throw new Error('ADMIN_SETUP_SECRET missing in apps/api/.env');

  // clean portal fixtures so the test is repeatable
  await prisma.adminAuditLog.deleteMany();
  await prisma.adminSession.deleteMany();
  await prisma.admin.deleteMany();

  // ---------------------------------------------------------------- setup
  console.log('\n[setup] one-time owner creation is authorised by the server-side secret');
  const anon = new Client();
  const st = await anon.get('/portal/setup/status');
  check('setup status: owner missing, setup enabled by env secret', st.status === 200 && st.data.setupRequired === true && st.data.setupEnabled === true, st.data);

  const badSecret = await anon.post('/portal/setup', { setupSecret: 'wrong-secret-value-123', pin: OWNER_PIN, name: 'Owner' });
  check('setup rejects a wrong setup secret (403) and creates nothing', badSecret.status === 403 && badSecret.data?.code === 'SETUP_SECRET_INVALID' && (await prisma.admin.count()) === 0, badSecret.data);

  const weak = await anon.post('/portal/setup', { setupSecret: SECRET, pin: '12345678', name: 'Owner' });
  check('setup rejects a weak PIN (400) and creates nothing', weak.status === 400 && (await prisma.admin.count()) === 0, weak.data);

  const owner = new Client();
  const setup = await owner.post('/portal/setup', { setupSecret: SECRET, pin: OWNER_PIN, name: 'Owner' });
  const setCookie = owner.lastSetCookie.join(' | ');
  check('setup with the deployment secret creates the OWNER account', setup.status === 200 && setup.data?.admin?.role === 'OWNER', setup.data);
  check('session cookie is HttpOnly and CSRF cookie is a separate value', /dsa_admin_session=[^;]+;.*HttpOnly/i.test(setCookie) && !!owner.cookies.get('dsa_admin_csrf') && owner.cookies.get('dsa_admin_csrf') !== owner.cookies.get('dsa_admin_session'), setCookie.slice(0, 200));
  const again = await anon.post('/portal/setup', { setupSecret: SECRET, pin: OWNER_PIN, name: 'Thief' });
  check('setup cannot be claimed again once the owner exists (409)', again.status === 409 && again.data?.code === 'SETUP_ALREADY_COMPLETED', again.data);
  const dbAdmin: any = await prisma.admin.findFirst();
  check('PIN is stored only as an Argon2id hash (no plaintext)', !!dbAdmin && /^\$argon2id\$/.test(dbAdmin.pinHash) && !JSON.stringify(dbAdmin).includes(OWNER_PIN), dbAdmin?.pinHash?.slice(0, 24));

  // ---------------------------------------------------------------- 1 & 2: student isolation
  console.log('\n[1,2] student can never use the admin portal');
  const student = await studentLogin('student@dsamonster.in', 'Student@123');
  check('student signs in normally (student login untouched)', [200, 201].includes(student.r.status) && !!student.c.cookies.get('dsa_token'), student.r.status);
  const sMe = await student.c.get('/portal/me');
  check('1/2 student cookie is rejected by GET /portal/me (401 ADMIN_AUTH_REQUIRED)', sMe.status === 401 && sMe.data?.code === 'ADMIN_AUTH_REQUIRED', sMe.data);
  for (const p of ['/portal/overview', '/portal/students', '/portal/courses', '/portal/problems', '/portal/settings', '/portal/analytics', '/portal/audit', '/portal/admins']) {
    const r = await student.c.get(p);
    if (!(r.status === 401)) { check(`2 student cannot read ${p}`, false, r.status); }
  }
  check('2 student cannot read any admin API (overview, students, courses, problems, settings, analytics, audit, admins)', true);
  const bearer = await fetch(`${API}/portal/overview`, { headers: { authorization: `Bearer ${student.r.data.accessToken}` } });
  check('2 student JWT as Bearer token is rejected too (401)', bearer.status === 401);
  const legacy = await student.c.get('/admin/overview');
  check('student role cannot use the legacy JWT admin API either (403)', legacy.status === 403, legacy.status);
  const sPatch = await student.c.put('/portal/settings', { arenaEnabled: false });
  check('student cannot PATCH admin settings (401/403)', sPatch.status === 401 || sPatch.status === 403, sPatch.status);

  // ---------------------------------------------------------------- 12: web URL protection
  console.log('\n[12] direct URL access without authentication is blocked');
  for (const path of ['/admin', '/admin/dashboard', '/admin/students', '/admin/problems', '/admin/settings']) {
    const r = await fetch(WEB + path, { redirect: 'manual' });
    check(`12 ${path} without session redirects (307) to /admin/login`, r.status === 307 && (r.headers.get('location') || '').includes('/admin/login'), { status: r.status, loc: r.headers.get('location') });
  }
  const loginPage = await fetch(WEB + '/admin/login');
  check('admin login page is reachable without a session (200)', loginPage.status === 200);

  // ---------------------------------------------------------------- 3 & 4: PIN login
  console.log('\n[3,4] PIN login');
  const wrong = new Client();
  const w1 = await wrong.post('/portal/login', { pin: 'Wrong#Pin2026' });
  check('4 incorrect PIN is rejected (401 INVALID_PIN)', w1.status === 401 && w1.data?.code === 'INVALID_PIN', w1.data);
  const owner2 = new Client();
  const ok = await owner2.post('/portal/login', { pin: OWNER_PIN });
  check('3 correct PIN logs in and sets the session cookie', ok.status === 200 && ok.data?.admin?.role === 'OWNER' && !!owner2.cookies.get('dsa_admin_session'), ok.data);
  const me = await owner2.get('/portal/me');
  check('3 session is accepted by GET /portal/me', me.status === 200 && me.data?.isOwner === true && me.data?.admin?.name === 'Owner', me.data);
  const check2 = await owner2.get('/portal/overview');
  check('3 authenticated admin can load the dashboard overview', check2.status === 200 && typeof check2.data?.students?.total === 'number', check2.status);

  // ---------------------------------------------------------------- CSRF
  console.log('\n[csrf] double-submit token required on mutations');
  const noCsrf = await owner2.post('/portal/modules/module--python--1/publish', {}, { csrf: false });
  check('mutation without x-admin-csrf is rejected (403 ADMIN_CSRF_INVALID)', noCsrf.status === 403 && noCsrf.data?.code === 'ADMIN_CSRF_INVALID', noCsrf.data);
  const wrongCsrf = await owner2.req('POST', '/portal/modules/module--python--1/publish', {}, { csrf: false, headers: { 'x-admin-csrf': 'deadbeef' } });
  check('mutation with a wrong CSRF token is rejected (403)', wrongCsrf.status === 403, wrongCsrf.status);

  // ---------------------------------------------------------------- 5: lockout
  console.log('\n[5] repeated failures are limited');
  const brute = new Client();
  const codes: number[] = [];
  for (let i = 0; i < 5; i++) codes.push((await brute.post('/portal/login', { pin: 'Wrong#Pin2026' })).status);
  check('5 five failed attempts in a row: 4x 401 then 423 lockdown', JSON.stringify(codes) === JSON.stringify([401, 401, 401, 401, 423]), codes);
  const during = await brute.post('/portal/login', { pin: OWNER_PIN });
  check('5 correct PIN is refused while locked (423 ADMIN_LOCKED)', during.status === 423 && during.data?.code === 'ADMIN_LOCKED', during.data);
  const auditLock = await prisma.adminAuditLog.findFirst({ where: { action: 'login.locked' } });
  check('5 lockout is recorded in the audit log', !!auditLock);
  await prisma.admin.updateMany({ data: { lockedUntil: null, failedAttempts: 0 } });

  // ---------------------------------------------------------------- 6: session expiry
  console.log('\n[6] session expiry');
  const exp = new Client();
  const expLogin = await exp.post('/portal/login', { pin: OWNER_PIN });
  check('session created for expiry test', expLogin.status === 200);
  await prisma.adminSession.updateMany({ where: { revokedAt: null }, data: { expiresAt: new Date(Date.now() - 60_000) } });
  const expMe = await exp.get('/portal/me');
  check('6 expired session is rejected (401 ADMIN_SESSION_EXPIRED)', expMe.status === 401 && expMe.data?.code === 'ADMIN_SESSION_EXPIRED', expMe.data);
  const expiredRow = await prisma.adminSession.findFirst({ where: { revokedAt: { not: null } }, orderBy: { createdAt: 'desc' } });
  check('6 expired session is marked revoked in the database', !!expiredRow);
  // idle timeout: a fresh session whose lastSeenAt is older than the idle window
  const idle = new Client();
  const idleLogin = await idle.post('/portal/login', { pin: OWNER_PIN });
  await prisma.adminSession.updateMany({ where: { revokedAt: null }, data: { lastSeenAt: new Date(Date.now() - 3 * 60 * 60 * 1000) } });
  const idleMe = await idle.get('/portal/me');
  check('6 idle session (last seen 3h ago) is rejected as expired', idleLogin.status === 200 && idleMe.status === 401 && idleMe.data?.code === 'ADMIN_SESSION_EXPIRED', idleMe.data);

  // ---------------------------------------------------------------- 7: change PIN
  console.log('\n[7] change PIN');
  const chg = new Client();
  const chgLogin = await chg.post('/portal/login', { pin: OWNER_PIN });
  check('login before PIN change', chgLogin.status === 200);
  const wrongCurrent = await chg.post('/portal/change-pin', { currentPin: 'Not#ThePin1', newPin: NEW_PIN });
  check('change PIN with a wrong current PIN is rejected (400)', wrongCurrent.status === 400 && wrongCurrent.data?.code === 'INVALID_CURRENT_PIN', wrongCurrent.data);
  const weakNew = await chg.post('/portal/change-pin', { currentPin: OWNER_PIN, newPin: 'short1' });
  check('change PIN to a weak PIN is rejected (400)', weakNew.status === 400, weakNew.status);
  const changed = await chg.post('/portal/change-pin', { currentPin: OWNER_PIN, newPin: NEW_PIN });
  check('7 PIN changed successfully and every session is revoked', changed.status === 200 && changed.data?.relogin === true, changed.data);
  const oldSession = await chg.get('/portal/me');
  check('7 old session is no longer valid after the change (401)', oldSession.status === 401, oldSession.status);
  const oldPinLogin = await new Client().post('/portal/login', { pin: OWNER_PIN });
  check('7 old PIN no longer works (401)', oldPinLogin.status === 401, oldPinLogin.status);
  const owner3 = new Client();
  const newPinLogin = await owner3.post('/portal/login', { pin: NEW_PIN });
  check('7 new PIN works (200)', newPinLogin.status === 200, newPinLogin.data);
  const auditPin = await prisma.adminAuditLog.findFirst({ where: { action: 'pin.changed' } });
  check('7 PIN change is audited (no PIN in the audit row)', !!auditPin && !JSON.stringify(auditPin).includes(NEW_PIN));
  const back = await owner3.post('/portal/change-pin', { currentPin: NEW_PIN, newPin: OWNER_PIN });
  check('PIN changed back to the fixture PIN', back.status === 200, back.status);
  const admin = new Client();
  check('re-login after PIN rotation', (await admin.post('/portal/login', { pin: OWNER_PIN })).status === 200);

  // ---------------------------------------------------------------- 8: lessons
  console.log('\n[8] create / edit / publish lessons');
  const mod: any = await prisma.trackModule.findFirst({ where: { languageId: 'lang--python' }, orderBy: { order: 'asc' } });
  const slug = `portal-e2e-${stamp}`;
  const created = await admin.post('/portal/topics', { moduleId: mod.id, slug, title: 'Portal E2E Lesson', titleKn: 'ಪೋರ್ಟಲ್ ಪಾಠ', summary: 'temp', summaryKn: 'temp' });
  check('8 admin can create a lesson draft', created.status === 201 && created.data?.id === `topic--python--${slug}` && created.data?.published === false, created.data);
  const topicId = created.data?.id;
  const draftContent = { concept: { en: { what: 'A loop repeats work.', why: '', real: '', how: '', rules: [], mistakes: [] } }, code: { code: 'print(1)', output: '1' } };
  await admin.patch(`/portal/topics/${topicId}`, { content: draftContent });
  const pubIncomplete = await admin.post(`/portal/topics/${topicId}/publish`);
  check('8 incomplete lesson cannot be published (422 CONTENT_INCOMPLETE)', pubIncomplete.status === 422 && pubIncomplete.data?.code === 'CONTENT_INCOMPLETE' && Array.isArray(pubIncomplete.data?.missing) && pubIncomplete.data.missing.length > 0, pubIncomplete.data);

  const full = {
    concept: {
      en: { what: 'A loop repeats work.', why: 'Less repetition.', real: 'A playlist repeats songs.', how: 'for x in items: body', rules: ['indent'], mistakes: ['infinite loop'] },
      kn: { what: 'ಲೂಪ್ ಕೆಲಸವನ್ನು ಪುನರಾವರ್ತಿಸುತ್ತದೆ.', why: 'ಪುನರಾವರ್ತನೆ ಕಡಿಮೆ.', real: 'ಪ್ಲೇಲಿಸ್ಟ್.', how: 'for x in items: body', rules: ['ಇಂಡೆಂಟ್'], mistakes: ['ಅಪರಿಮಿತ ಲೂಪ್'] },
    },
    visual: { type: 'steps', title: 'Loop walk', titleKn: 'ಲೂಪ್ ನಡಿಗೆ', steps: [{ label: 'Start', detail: 'i = 0', labelKn: 'ಪ್ರಾರಂಭ', detailKn: 'i = 0' }] },
    code: { syntax: 'for x in items:', code: 'for i in range(3):\n    print(i)', stdin: '', output: '0\n1\n2' },
    teacher: { problem: { en: 'Print 0..2.', kn: '0..2 ಮುದ್ರಿಸಿ.' }, code: 'for i in range(3):\n    print(i)', stdin: '', expected: '0\n1\n2' },
    mastery: { passPercent: 70, questions: [1, 2, 3].map((n) => ({ kind: 'MCQ', prompt: { en: `Q${n}`, kn: `ಪ್ರ${n}` }, options: ['a', 'b'], answer: 0, explain: { en: 'because', kn: 'ಏಕೆಂದರೆ' }, tag: 'loops' })) },
    exercises: [1, 2].map((n) => ({ prompt: `Print ${n}`, promptKn: `ಮುದ್ರಿಸಿ ${n}`, hints: ['use print'], hintsKn: ['print ಬಳಸಿ'], answer: { python: `print(${n})` }, explain: 'prints', explainKn: 'ಮುದ್ರಿಸುತ್ತದೆ' })),
  };
  const saved = await admin.patch(`/portal/topics/${topicId}`, { content: full });
  check('8 admin can edit lesson content (bilingual, code, visual, teacher, mastery, exercises)', saved.status === 200 && saved.data?.completeness?.status === 'COMPLETE', saved.data?.completeness?.missing);
  const published = await admin.post(`/portal/topics/${topicId}/publish`);
  check('8 complete lesson publishes successfully', published.status === 200 && published.data?.published === true, published.data);
  const preview = await admin.get(`/portal/topics/${topicId}/preview`);
  check('8 student preview strips mastery answer keys', preview.status === 200 && preview.data?.content?.mastery?.questions?.every((q: any) => !('answer' in q) && !('explain' in q)) && preview.data?.previewNote?.includes('sanitized'), preview.data?.content?.mastery?.questions?.[0]);
  const sRoad: any = await student.c.get('/tracks/python/roadmap');
  const inRoad = sRoad.data?.modules?.flatMap((m: any) => m.topics).find((t: any) => t.id === topicId);
  check('8 published lesson appears in the student roadmap API', sRoad.status === 200 && !!inRoad && inRoad.published === true && inRoad.status !== 'COMING_SOON', inRoad);
  const unpub = await admin.post(`/portal/topics/${topicId}/unpublish`);
  check('8 admin can unpublish the lesson', unpub.status === 200 && unpub.data?.published === false, unpub.data);
  // editing an existing authored lesson (minutes), then restoring it
  const existing: any = await prisma.trackTopic.findFirst({ where: { languageId: 'lang--python', published: true, slug: { not: slug } }, orderBy: { order: 'asc' } });
  const edited = await admin.patch(`/portal/topics/${existing.id}`, { minutes: existing.minutes + 1 });
  check('8 editing an existing seeded lesson persists', edited.status === 200 && edited.data?.minutes === existing.minutes + 1, edited.data?.minutes);
  await admin.patch(`/portal/topics/${existing.id}`, { minutes: existing.minutes });
  await prisma.trackTopic.delete({ where: { id: topicId } });

  // ---------------------------------------------------------------- 9 & 10: problems
  console.log('\n[9,10] create / edit Arena problems, hidden tests protected');
  const pslug = `arena-e2e-${stamp}`;
  const pDraft = await admin.post('/portal/problems', { slug: pslug, title: 'Portal E2E Problem', level: 1, difficulty: 'BEGINNER' });
  check('9 admin can create a problem draft', pDraft.status === 201 && pDraft.data?.published === false, pDraft.data);
  const pid = pDraft.data?.id;
  const pPubIncomplete = await admin.post(`/portal/problems/${pid}/publish`);
  check('9 incomplete problem cannot be published (422)', pPubIncomplete.status === 422 && pPubIncomplete.data?.code === 'CONTENT_INCOMPLETE', pPubIncomplete.data);
  const starter = Object.fromEntries(['python', 'javascript', 'cpp', 'c', 'java'].map((l) => [l, l === 'python' ? 'n = int(input())\nprint(424242)' : '// starter']));
  const pFull = {
    tags: ['arrays', 'loops'], statement: 'Print the secret number.', constraints: '1 <= n <= 10', examples: [{ input: '1', output: '424242' }],
    hints: ['hint one', 'hint two', 'hint three'], starterCode: starter, explanation: 'Always print the number.', complexity: 'O(1)', visualizer: 'none',
    tests: [
      { input: '1', expectedOutput: '424242', isSample: true },
      { input: '2', expectedOutput: '731731', isSample: false },
      { input: '3', expectedOutput: '555001', isSample: false },
      { input: '4', expectedOutput: '999111', isSample: false },
    ],
  };
  const pSaved = await admin.patch(`/portal/problems/${pid}`, pFull);
  check('9 admin can edit statement, tests, hints, 5-language starters, visualizer', pSaved.status === 200 && pSaved.data?.completeness?.status === 'COMPLETE' && pSaved.data?.completeness?.hiddenCount === 3, pSaved.data?.completeness?.missing);
  const pPub = await admin.post(`/portal/problems/${pid}/publish`);
  check('9 complete problem publishes successfully', pPub.status === 200 && pPub.data?.published === true, pPub.data);

  const arena = await studentLogin('are2e_264042@dsamonster.in', 'Monster@123');
  check('arena-eligible student signs in for the student-view checks', [200, 201].includes(arena.r.status) && !!arena.c.cookies.get('dsa_token'), arena.r.status);
  const sProblem: any = await arena.c.get(`/arena/problems/${pslug}`);
  const sJson = JSON.stringify(sProblem.data);
  check('9 published problem is visible to students through the Arena API', sProblem.status === 200 && sProblem.data?.slug === pslug, sProblem.status);
  check('10 student payload contains NO hidden expected outputs', !sJson.includes('731731') && !sJson.includes('555001') && !sJson.includes('999111'), sJson.slice(0, 200));
  check('10 student payload exposes only the sample test', Array.isArray(sProblem.data?.sampleTests) && sProblem.data.sampleTests.length === 1 && (sProblem.data.sampleTests[0].output ?? sProblem.data.sampleTests[0].expectedOutput) === '424242' && sProblem.data.testsCount === 4, sProblem.data?.sampleTests);
  const pPreview: any = await admin.get(`/portal/problems/${pid}/preview`);
  const pvJson = JSON.stringify(pPreview.data);
  check('10 admin "preview as student" also hides hidden tests', pPreview.status === 200 && !pvJson.includes('731731') && !pvJson.includes('expectedOutput') && pPreview.data.sampleTests.length === 1, pvJson.slice(0, 160));
  const pEdit = await admin.patch(`/portal/problems/${pid}`, { title: 'Portal E2E Problem (edited)' });
  check('9 admin can edit an existing problem', pEdit.status === 200 && pEdit.data?.title === 'Portal E2E Problem (edited)', pEdit.data?.title);
  const pUnpub = await admin.post(`/portal/problems/${pid}/unpublish`);
  const sAfter: any = await arena.c.get(`/arena/problems/${pslug}`);
  check('9 unpublished problem disappears from the student API', pUnpub.status === 200 && pUnpub.data?.published === false && sAfter.status >= 400, { unpub: pUnpub.status, student: sAfter.status });
  await prisma.arenaProblem.delete({ where: { id: pid } });

  // ---------------------------------------------------------------- 11: logout
  console.log('\n[11] logout');
  const lo = new Client();
  const loLogin = await lo.post('/portal/login', { pin: OWNER_PIN });
  const loOut = await lo.post('/portal/logout');
  const loMe = await lo.get('/portal/me');
  check('11 logout revokes the session (me → 401) and clears the cookies', loLogin.status === 200 && loOut.status === 200 && loMe.status === 401, { out: loOut.status, me: loMe.status });
  check('11 logout sends Set-Cookie that clears the session cookie', lo.lastSetCookie.some((c) => c.startsWith('dsa_admin_session=;')) || !lo.cookies.get('dsa_admin_session'), lo.lastSetCookie.slice(0, 2));
  const revokedCount = await prisma.adminSession.count({ where: { revokedAt: { not: null } } });
  check('11 sessions are revoked (not deleted) in the database', revokedCount >= 1, revokedCount);
  const loAudit = await prisma.adminAuditLog.findFirst({ where: { action: 'logout' } });
  check('11 logout is audited', !!loAudit);

  // ---------------------------------------------------------------- owner: admins + audit
  console.log('\n[owner] additional admins are tightly controlled');
  const createdAdmin = await admin.post('/portal/admins', { name: 'Second Admin', pin: 'Second#Admin2026' });
  check('owner can create an additional ADMIN (not another owner)', createdAdmin.status === 201 && createdAdmin.data?.role === 'ADMIN', createdAdmin.data);
  const second = new Client();
  const secondLogin = await second.post('/portal/login', { pin: 'Second#Admin2026' });
  check('additional admin can sign in with its own PIN', secondLogin.status === 200 && secondLogin.data?.admin?.role === 'ADMIN', secondLogin.data);
  const secondAdmins = await second.get('/portal/admins');
  const secondSettings = await second.put('/portal/settings', { arenaEnabled: false });
  const secondAudit = await second.get('/portal/audit');
  check('non-owner admin gets 403 OWNER_ONLY on admins, settings writes and the audit log', secondAdmins.status === 403 && secondSettings.status === 403 && secondAudit.status === 403 && secondAdmins.data?.code === 'OWNER_ONLY', { a: secondAdmins.status, s: secondSettings.status, l: secondAudit.status });
  const secondDash = await second.get('/portal/overview');
  check('non-owner admin can still use the dashboard', secondDash.status === 200);
  const ownMe: any = await admin.get('/portal/me');
  const selfDeact = await admin.patch(`/portal/admins/${ownMe.data.admin.id}`, { active: false });
  check('owner cannot deactivate themselves (400 CANNOT_TARGET_SELF)', selfDeact.status === 400 && selfDeact.data?.code === 'CANNOT_TARGET_SELF', selfDeact.data);
  const deact = await admin.patch(`/portal/admins/${createdAdmin.data.id}`, { active: false });
  const secondAfter = await second.get('/portal/me');
  check('deactivated admin loses the session immediately (401)', deact.status === 200 && secondAfter.status === 401, secondAfter.status);
  await prisma.admin.delete({ where: { id: createdAdmin.data.id } });

  // ---------------------------------------------------------------- suspension + settings
  console.log('\n[students & settings] suspend / reactivate and real platform switches');
  const susEmail = `portal_e2e_${stamp}@dsamonster.in`;
  const sus = new Client();
  const reg = await sus.req('POST', '/auth/register', { email: susEmail, username: `pe2e${stamp}`, password: 'Monster@123', name: 'Portal Suspend Test' });
  check('temp student registers normally', [200, 201].includes(reg.status) && !!reg.data?.user?.id, reg.status);
  const susId = reg.data?.user?.id;
  const susRes = await admin.post(`/portal/students/${susId}/suspend`, { reason: 'e2e portal test' });
  const susLogin = await new Client().req('POST', '/auth/login', { identifier: susEmail, password: 'Monster@123' });
  const susMe = await sus.get('/auth/me');
  check('suspended student: login blocked (403 ACCOUNT_SUSPENDED) and live token rejected', susRes.status === 200 && susLogin.status === 403 && susLogin.data?.code === 'ACCOUNT_SUSPENDED' && susMe.status === 403, { login: susLogin.status, me: susMe.status });
  const reac = await admin.post(`/portal/students/${susId}/reactivate`);
  const susLogin2 = await new Client().req('POST', '/auth/login', { identifier: susEmail, password: 'Monster@123' });
  check('reactivated student can sign in again', reac.status === 200 && [200, 201].includes(susLogin2.status), susLogin2.status);

  try {
    const s1 = await admin.put('/portal/settings', { registrationOpen: false });
    const closedReg = await new Client().req('POST', '/auth/register', { email: `closed_${stamp}@dsamonster.in`, username: `closed${stamp}`, password: 'Monster@123', name: 'Closed' });
    check('registrationOpen=false is enforced by the API (403 REGISTRATION_CLOSED)', s1.status === 200 && closedReg.status === 403 && closedReg.data?.code === 'REGISTRATION_CLOSED', closedReg.status);
    await admin.put('/portal/settings', { registrationOpen: true });
    const s2 = await admin.put('/portal/settings', { arenaEnabled: false });
    const catOff = await student.c.get('/arena/catalog');
    check('arenaEnabled=false is enforced by the API (403 ARENA_DISABLED)', s2.status === 200 && catOff.status === 403 && catOff.data?.code === 'ARENA_DISABLED', catOff.status);
  } finally {
    await admin.put('/portal/settings', { registrationOpen: true, arenaEnabled: true });
  }
  const catOn = await student.c.get('/arena/catalog');
  check('re-enabling the Arena restores the student catalog (200)', catOn.status === 200, catOn.status);
  await prisma.user.delete({ where: { id: susId } }).catch(() => undefined);

  // ---------------------------------------------------------------- dashboard modules & audit
  console.log('\n[dashboard] module endpoints');
  const courses = await admin.get('/portal/courses');
  check('courses: five language tracks with modules', courses.status === 200 && Array.isArray(courses.data) && courses.data.length === 5 && courses.data.every((l: any) => l.modules.length > 0), courses.status);
  const topics = await admin.get('/portal/topics?status=PUBLISHED');
  check('lessons list + completeness states available', topics.status === 200 && topics.data.total > 0 && topics.data.topics.every((t: any) => ['PUBLISHED', 'COMPLETE'].includes(t.status)), topics.data?.total);
  const problems = await admin.get('/portal/problems?level=1');
  check('problems list with completeness + sample/hidden counts', problems.status === 200 && problems.data.total >= 15 && problems.data.problems.every((p: any) => typeof p.sampleCount === 'number' && typeof p.hiddenCount === 'number'), problems.data?.total);
  const subs = await admin.get('/portal/submissions?source=arena');
  check('submissions list', subs.status === 200 && Array.isArray(subs.data.rows), subs.status);
  const exams = await admin.get('/portal/exams');
  check('exams module returns real Python mastery exam data and an honest not-implemented note', exams.status === 200 && Array.isArray(exams.data.exams) && typeof exams.data.notes?.missing === 'string', exams.status);
  const projects = await admin.get('/portal/projects');
  check('projects module honestly reports that the project engine is not implemented', projects.status === 200 && projects.data.implemented === false && Array.isArray(projects.data.projects) && projects.data.projects.length === 0, projects.data?.implemented);
  const analytics = await admin.get('/portal/analytics');
  check('analytics returns mastery, weak topics, popular lessons and arena performance', analytics.status === 200 && Array.isArray(analytics.data.languageMastery) && Array.isArray(analytics.data.weakTopics) && !!analytics.data.problemPerformance, analytics.status);
  const audit = await admin.get('/portal/audit');
  const actions = new Set((audit.data || []).map((a: any) => a.action));
  check('audit log captured setup, login, lockout, pin change, lesson + problem mutations, student + settings actions', ['setup.owner_created', 'login.success', 'login.locked', 'pin.changed', 'topic.created', 'problem.created', 'student.suspended', 'settings.updated', 'logout', 'admin.created'].every((a) => actions.has(a)), Array.from(actions));
  const auditJson = JSON.stringify(audit.data);
  check('audit log never contains the PIN or the setup secret', !auditJson.includes(OWNER_PIN) && !auditJson.includes(NEW_PIN) && !auditJson.includes(SECRET));

  console.log(`\nAdmin portal E2E: ${pass} passed, ${fail} failed`);
  await prisma.$disconnect();
  if (fail) process.exit(1);
}

main().catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
