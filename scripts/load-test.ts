/**
 * G4 — lightweight load & burst checks (not a full performance programme).
 *   npx tsx scripts/load-test.ts
 * Measures latency percentiles and error rates for: health probe, authenticated read endpoint,
 * and a credential-stuffing burst (rate limiter must absorb it with 429s, never 5xx).
 */
const API = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
let pass = 0; const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => { if (ok) pass++; else fails.push(name); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra).slice(0, 300) : ''}`); };
const stamp = Date.now().toString(36);
const RUN_IP = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`;
const pct = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
const summarize = (name: string, lat: number[], statuses: number[]) => {
  const s = [...lat].sort((a, b) => a - b);
  const errors = statuses.filter((c) => c >= 500).length;
  const ok = statuses.filter((c) => c < 400).length;
  console.log(`  ${name}: n=${lat.length} ok=${ok} 5xx=${errors} p50=${pct(s, 50)}ms p95=${pct(s, 95)}ms p99=${pct(s, 99)}ms max=${s[s.length - 1]}ms`);
  return { errors, ok, p50: pct(s, 50), p95: pct(s, 95), p99: pct(s, 99) };
};
async function pool<T>(total: number, concurrency: number, fn: (i: number) => Promise<T>): Promise<T[]> {
  const out: T[] = new Array(total); let next = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => { while (true) { const i = next++; if (i >= total) return; out[i] = await fn(i); } }));
  return out;
}

async function main() {
  // 1. health probe
  const t1: number[] = []; const s1: number[] = [];
  await pool(300, 25, async () => { const t = Date.now(); const r = await fetch(`${API}/health`); s1.push(r.status); await r.text(); t1.push(Date.now() - t); });
  const h = summarize('GET /health ×300 c=25', t1, s1);
  check('health probe: no 5xx under load and p95 under 1500 ms', h.errors === 0 && h.p95 < 1500, h);

  // 2. authenticated read endpoint (session-bound auth → 2 DB lookups per request)
  const email = `load_${stamp}@dsamonster.in`;
  const reg = await fetch(`${API}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': RUN_IP, 'user-agent': 'G4-Load/1.0' }, body: JSON.stringify({ email, username: `load_${stamp}`.slice(0, 20), password: 'Monster@123', name: 'Load User' }) });
  const regBody: any = await reg.json();
  const cookie = (reg.headers.getSetCookie() || []).map((c) => c.split(';')[0]).join('; ');
  const userId = regBody?.user?.id;
  check('load fixture student created', reg.status === 201 && !!cookie, reg.status);
  const t2: number[] = []; const s2: number[] = [];
  await pool(240, 20, async () => { const t = Date.now(); const r = await fetch(`${API}/exams`, { headers: { cookie, 'x-forwarded-for': RUN_IP } }); s2.push(r.status); await r.text(); t2.push(Date.now() - t); });
  const a = summarize('GET /exams (authenticated) ×240 c=20', t2, s2);
  check('authenticated reads: all 200, no 5xx, p95 under 2000 ms', a.errors === 0 && s2.every((c) => c === 200) && a.p95 < 2000, { ...a, statuses: [...new Set(s2)] });

  // 3. credential-stuffing burst: the limiter must answer 429 for the excess and never 5xx
  const burstIp = `10.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`;
  const t3: number[] = []; const s3: number[] = [];
  await pool(120, 30, async () => { const t = Date.now(); const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': burstIp }, body: JSON.stringify({ identifier: 'nobody_' + stamp, password: 'Wrong@123' }) }); s3.push(r.status); await r.text(); t3.push(Date.now() - t); });
  const b = summarize('POST /auth/login burst ×120 c=30', t3, s3);
  const limited = s3.filter((c) => c === 429).length;
  check('login burst: rate limiter absorbs the excess with 429s, no 5xx', b.errors === 0 && limited >= 100 && s3.every((c) => c === 401 || c === 429), { limited, distinct: [...new Set(s3)] });

  if (userId) {
    const fs = await import('fs');
    const env: Record<string, string> = {};
    for (const line of fs.readFileSync('apps/api/.env', 'utf8').split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim()); if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, ''); }
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient({ datasources: { db: { url: env.DATABASE_URL } } });
    await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
    await prisma.$disconnect();
  }
}

main().then(() => { console.log(`\nLoad checks: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0); }).catch((e) => { console.error('load test crashed:', e?.message || e); process.exit(1); });
