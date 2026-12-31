/**
 * Production hardening checks against the running API.
 *   1. Security headers on responses (helmet) and no X-Powered-By.
 *   2. /health reports database, cache and real judge sandbox toolchain availability.
 *   3. Per-IP login rate limit returns 429 TOO_MANY_REQUESTS and is isolated per client address.
 *
 * The rate-limit check uses a spoofed X-Forwarded-For address (the API trusts one proxy hop) so it never
 * consumes the bucket used by localhost test runs.
 */
const API = 'http://127.0.0.1:4000/api/v1';

let pass = 0;
const fails: string[] = [];
function check(name: string, ok: boolean, extra?: unknown) {
  if (ok) pass++;
  else fails.push(name);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra) : ''}`);
}

async function main() {
  // 1. headers
  const res = await fetch(`${API}/health`);
  const body: any = await res.json();
  check('health 200', res.status === 200, res.status);
  check('X-Content-Type-Options: nosniff', res.headers.get('x-content-type-options') === 'nosniff', res.headers.get('x-content-type-options'));
  check('X-Frame-Options present', !!res.headers.get('x-frame-options'), res.headers.get('x-frame-options'));
  check('Referrer-Policy present', !!res.headers.get('referrer-policy'), res.headers.get('referrer-policy'));
  check('X-Powered-By removed', !res.headers.get('x-powered-by'), res.headers.get('x-powered-by'));

  // 2. health payload
  check('health: database up', body.database === 'up', body.database);
  check('health: cache reported', typeof body.cache === 'string' && body.cache.length > 0, body.cache);
  const sandbox = body.judge?.sandbox;
  check(
    'health: judge sandbox reports five language toolchains',
    !!sandbox && ['python', 'javascript', 'c', 'cpp', 'java'].every((k) => typeof sandbox[k] === 'boolean'),
    sandbox,
  );
  check('health: uptime + memory reported', typeof body.uptimeSec === 'number' && typeof body.memoryMb === 'number', { u: body.uptimeSec, m: body.memoryMb });

  // 3. rate limit on a dedicated client address
  const spoof = '203.0.113.77';
  const limit = Math.max(5, Number(process.env.AUTH_RATE_LOGIN_MAX || 120));
  let limited: any = null;
  for (let i = 0; i < limit + 3; i++) {
    const r = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': spoof },
      body: JSON.stringify({ identifier: 'nobody@example.invalid', password: 'wrong-password-123' }),
    });
    if (r.status === 429) {
      limited = await r.json();
      break;
    }
  }
  check(`login rate limit returns 429 after ${limit} requests from one address`, !!limited && limited.code === 'TOO_MANY_REQUESTS', limited);
  const other = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.88' },
    body: JSON.stringify({ identifier: 'nobody@example.invalid', password: 'wrong-password-123' }),
  });
  check('rate limit is per client address (other address still reaches auth → 401)', other.status === 401, other.status);

  console.log(`\nHardening checks: ${pass} passed, ${fails.length} failed`);
  if (fails.length) process.exit(1);
}

main().catch((e) => {
  console.error('Hardening check crashed:', e);
  process.exit(1);
});
