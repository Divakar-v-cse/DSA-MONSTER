/**
 * Safe migration deployment for production/staging.
 *
 *   npx tsx scripts/db-migrate.ts [--no-backup] [--out <dir>] [--url <postgres url>]
 *
 * Steps:
 *   1. `prisma migrate status` — stops if the database has drifted from the migration history.
 *   2. If migrations are pending: takes a verified pg_dump backup first (unless --no-backup).
 *   3. `prisma migrate deploy` — applies ONLY pending migrations. This script never calls
 *      `migrate reset`, `migrate dev`, or `db push`, so it cannot drop or recreate the database.
 *   4. Re-checks status and verifies the live schema equals prisma/schema.prisma (migrate diff, exit code 0).
 */
import { join } from 'node:path';
import { databaseUrl, prisma, redact, REPO_ROOT } from './db-utils';
import { runBackup } from './db-backup';

const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback;
};
const flag = (name: string) => process.argv.includes(`--${name}`);

function drift(url: string): { ok: boolean; output: string } {
  return prisma(['migrate', 'diff', '--from-url', url, '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], url);
}

function main() {
  const url = databaseUrl(arg('url'));
  console.log(`Database: ${redact(url)}`);

  const before = prisma(['migrate', 'status'], url);
  const beforeOut = before.output;
  if (/drift detected|have been modified|is not in sync/i.test(beforeOut)) {
    console.error('STOP: the database schema has drifted from prisma/migrations.');
    console.error(beforeOut.split(/\r?\n/).slice(-14).join('\n'));
    console.error('Resolve the drift manually (compare with `prisma migrate diff`) before deploying migrations.');
    process.exit(1);
  }
  const pending = /not yet been applied|Following migration/i.test(beforeOut);
  if (!pending) {
    console.log('No pending migrations — database schema is up to date.');
  } else {
    console.log('Pending migrations detected.');
    if (!flag('no-backup')) {
      const outDir = arg('out') || join(REPO_ROOT, 'backups');
      const b = runBackup({ outDir, label: 'pre-migrate' });
      console.log(`Pre-migration backup: ${b.file} (${b.manifest.tocEntries} entries, sha256 ${b.manifest.sha256.slice(0, 16)}…)`);
    } else {
      console.log('Skipping pre-migration backup (--no-backup).');
    }
    const deploy = prisma(['migrate', 'deploy'], url);
    console.log(deploy.output.split(/\r?\n/).slice(-8).join('\n'));
    if (!deploy.ok) {
      console.error('migrate deploy FAILED — restore the pre-migration backup if needed (see DEPLOYMENT.md).');
      process.exit(1);
    }
  }

  const after = prisma(['migrate', 'status'], url);
  if (!/up to date/i.test(after.output)) {
    console.error('Migration status is not "up to date" after deploy:\n' + after.output);
    process.exit(1);
  }
  const d = drift(url);
  if (!d.ok) {
    console.error('Schema verification FAILED: live database differs from prisma/schema.prisma:\n' + d.output);
    process.exit(1);
  }
  console.log('Migration deploy complete — status up to date, live schema matches prisma/schema.prisma.');
}

try { main(); } catch (e) { console.error('db-migrate FAILED:', (e as Error).message); process.exit(1); }
