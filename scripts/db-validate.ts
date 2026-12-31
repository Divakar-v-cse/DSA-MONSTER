/**
 * Local / CI database validation (read-only against the configured database).
 *
 *   npx tsx scripts/db-validate.ts [--url <postgres url>] [--skip-replay]
 *
 *   1. prisma validate                      — schema file is valid
 *   2. prisma migrate status                — no pending or failed migrations
 *   3. migrate diff (db -> schema)          — live database matches the Prisma schema
 *   4. fresh replay on a disposable shadow database: `migrate deploy` from zero, then diff against the
 *      schema — proves prisma/migrations reproduces the whole schema on a new database. The shadow
 *      database is dropped afterwards; the configured database is never touched by this step.
 */
import { createDatabase, databaseUrl, dropDatabase, parseDbUrl, prisma, redact, stamp, tableCounts, withDatabase } from './db-utils';

const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback;
};
const flag = (name: string) => process.argv.includes(`--${name}`);

let failed = 0;
function step(name: string, ok: boolean, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

function main() {
  const url = databaseUrl(arg('url'));
  const base = parseDbUrl(url);
  console.log(`Database: ${redact(url)}\n`);

  const v = prisma(['validate'], url);
  step('prisma validate', v.ok, v.ok ? 'schema valid' : v.output.split(/\r?\n/).slice(-3).join(' '));

  const st = prisma(['migrate', 'status'], url);
  const upToDate = st.ok && /up to date/i.test(st.output);
  step('prisma migrate status', upToDate, upToDate ? 'no pending migrations' : st.output.split(/\r?\n/).slice(-4).join(' '));

  const d1 = prisma(['migrate', 'diff', '--from-url', url, '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], url);
  step('live database matches prisma/schema.prisma', d1.ok, d1.ok ? 'no drift' : d1.output.split(/\r?\n/).slice(0, 4).join(' '));

  if (!flag('skip-replay')) {
    const shadowName = `dsa_shadow_validate_${stamp()}`;
    try {
      createDatabase(base, shadowName, true);
      const shadowUrl = withDatabase(url, shadowName);
      const dep = prisma(['migrate', 'deploy'], shadowUrl);
      step('migrate deploy on a fresh shadow database', dep.ok, dep.ok ? 'baseline applied from zero' : dep.output.split(/\r?\n/).slice(-4).join(' '));
      const d2 = prisma(['migrate', 'diff', '--from-url', shadowUrl, '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], shadowUrl);
      step('migrations reproduce the schema (fresh replay diff)', d2.ok, d2.ok ? 'identical' : d2.output.split(/\r?\n/).slice(0, 4).join(' '));
      const counts = tableCounts(parseDbUrl(shadowUrl));
      const tables = Object.keys(counts).length;
      step('fresh database has the expected tables', counts.User === 0 && counts.Admin === 0 && counts.ArenaProblem === 0, `${tables} key tables present, all empty`);
    } finally {
      try { dropDatabase(base, shadowName); } catch (e) { console.log('  (warning) could not drop shadow db:', (e as Error).message); }
    }
  }

  console.log(`\nDatabase validation: ${failed === 0 ? 'OK' : failed + ' check(s) failed'}`);
  if (failed) process.exit(1);
}

try { main(); } catch (e) { console.error('db-validate FAILED:', (e as Error).message); process.exit(1); }
