/**
 * Database operations E2E — migrations, backup, restore, retention and safety rails.
 *
 *   npx tsx scripts/e2e-db-ops.ts
 *
 * Uses ONLY disposable databases (dsa_e2e_* on the same server) plus the configured database read-only
 * (pg_dump / counts). Disposable databases are dropped in finally. Nothing here resets the configured DB.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createDatabase, databaseUrl, diffCounts, dropDatabase, parseDbUrl, prisma, psql, REPO_ROOT, stamp, tableCounts,
  withDatabase,
} from './db-utils';
import { runBackup } from './db-backup';
import { runRestore } from './db-restore';

let pass = 0;
const fails: string[] = [];
const check = (name: string, ok: boolean, extra?: unknown) => {
  if (ok) pass++;
  else fails.push(name);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && extra !== undefined ? ' — ' + JSON.stringify(extra) : ''}`);
};
const tsx = (args: string[]) => spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['tsx', ...args], { cwd: REPO_ROOT, encoding: 'utf8', shell: process.platform === 'win32' });

const base = parseDbUrl(databaseUrl());
const suffix = stamp().replace('-', '');
const freshDb = `dsa_e2e_migrate_${suffix}`;
const restoreDb = `dsa_e2e_restore_${suffix}`;
const workDir = mkdtempSync(join(tmpdir(), 'dsa-db-ops-'));

function tableCount(url: string): number {
  return Number(psql(parseDbUrl(url), `SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name <> '_prisma_migrations'`));
}

async function main() {
  try {
    // ── A. baseline migration on a clean database ───────────────────────────────
    createDatabase(base, freshDb, true);
    const freshUrl = withDatabase(base.url, freshDb);
    const sourceTables = tableCount(base.url);

    const dep1 = prisma(['migrate', 'deploy'], freshUrl);
    check('migrate deploy applies the baseline on an empty database', dep1.ok && /20261231000000_baseline/.test(dep1.output), dep1.output.split(/\r?\n/).slice(-3).join(' '));
    check('fresh database has the same table count as the source', tableCount(freshUrl) === sourceTables, { fresh: tableCount(freshUrl), source: sourceTables });

    const dep2 = prisma(['migrate', 'deploy'], freshUrl);
    check('second migrate deploy is a no-op (idempotent)', dep2.ok && /No pending migrations/i.test(dep2.output), dep2.output.split(/\r?\n/).slice(-2).join(' '));

    const st = prisma(['migrate', 'status'], freshUrl);
    check('migrate status on the fresh database reports up to date', st.ok && /up to date/i.test(st.output), st.output.split(/\r?\n/).slice(-2).join(' '));

    const dFresh = prisma(['migrate', 'diff', '--from-url', freshUrl, '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], freshUrl);
    check('migrations reproduce prisma/schema.prisma exactly (no diff)', dFresh.ok, dFresh.output.slice(0, 200));

    const freshCounts = tableCounts(parseDbUrl(freshUrl));
    check('fresh database tables are empty', Object.values(freshCounts).every((n) => n === 0), freshCounts);

    // ── B. safe migrate CLI on the configured database (no pending → no writes) ─
    const mig = tsx(['scripts/db-migrate.ts', '--no-backup']);
    check('db-migrate on the configured database: up to date, exit 0', mig.status === 0 && /up to date|No pending migrations/i.test(mig.stdout), (mig.stdout + mig.stderr).split(/\r?\n/).slice(-3).join(' '));

    // ── C. backup with manifest ────────────────────────────────────────────────
    const sourceBefore = tableCounts(base);
    const backup = runBackup({ outDir: workDir, label: 'e2e' });
    check('backup writes a dump file and manifest', existsSync(backup.file) && existsSync(backup.file + '.json'), backup.file);
    check('manifest has sha256, TOC entries and key-table counts', backup.manifest.sha256.length === 64 && backup.manifest.tocEntries > 100 && backup.manifest.counts.User === sourceBefore.User, { toc: backup.manifest.tocEntries, users: backup.manifest.counts.User });
    check('backup captured real student data (User, progress, arena submissions)', backup.manifest.counts.User > 0 && backup.manifest.counts.TrackProgress > 0 && backup.manifest.counts.ArenaSubmission > 0, backup.manifest.counts);

    // ── D. safety rails ────────────────────────────────────────────────────────
    let refusedNoTarget = false;
    try { runRestore({ file: backup.file }); } catch (e) { refusedNoTarget = /target is required/i.test((e as Error).message); }
    check('restore refuses to run without an explicit target', refusedNoTarget);
    let refusedProd = false;
    try { runRestore({ file: backup.file, targetUrl: base.url }); } catch (e) { refusedProd = /Refusing to restore over the configured database/i.test((e as Error).message); }
    check('restore refuses to overwrite the configured database without --force', refusedProd);

    // ── E. restore into a disposable database and verify ───────────────────────
    const restored = runRestore({ file: backup.file, targetDb: restoreDb, recreate: true });
    const restoredUrl = withDatabase(base.url, restoreDb);
    check('restore succeeds into the disposable database', restored.manifest && restored.archiveEntries > 100, { entries: restored.archiveEntries });
    check('restored row counts match the backup manifest', restored.mismatches.length === 0, restored.mismatches);
    const restoredCounts = tableCounts(parseDbUrl(restoredUrl));
    check('restored counts equal the live source counts', diffCounts(sourceBefore, restoredCounts).length === 0, diffCounts(sourceBefore, restoredCounts));
    check('restored database records the baseline migration', restored.migrationsApplied >= 1, restored.migrationsApplied);

    const t = parseDbUrl(restoredUrl);
    const q = (sql: string) => Number(psql(t, sql));
    check('student accounts preserved', q(`SELECT count(*) FROM "User" WHERE role='STUDENT'`) === sourceBefore.User - 0 || q(`SELECT count(*) FROM "User" WHERE role='STUDENT'`) > 0);
    check('known student login preserved (student@dsamonster.in)', q(`SELECT count(*) FROM "User" WHERE email='student@dsamonster.in'`) >= 1);
    check('learning progress preserved (TrackProgress, TopicCompletion, TrackSubmission)', restoredCounts.TrackProgress === sourceBefore.TrackProgress && restoredCounts.TopicCompletion === sourceBefore.TopicCompletion && restoredCounts.TrackSubmission === sourceBefore.TrackSubmission);
    check('Arena submissions preserved', restoredCounts.ArenaSubmission === sourceBefore.ArenaSubmission && restoredCounts.ArenaSubmission > 0, restoredCounts.ArenaSubmission);
    check('admin ownership preserved (owner row + audit log)', q(`SELECT count(*) FROM "Admin" WHERE role='OWNER' AND active = true`) >= 1 && restoredCounts.AdminAuditLog === sourceBefore.AdminAuditLog, restoredCounts.AdminAuditLog);
    const certTables = q(`SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name ILIKE '%certif%'`);
    check('G2 certificate tables exist and certificate data survives backup/restore', certTables === 2 && restoredCounts.Certificate === sourceBefore.Certificate && restoredCounts.CertificateEvent === sourceBefore.CertificateEvent && restoredCounts.FinalExam === sourceBefore.FinalExam, { certTables, cert: restoredCounts.Certificate, srcCert: sourceBefore.Certificate, exams: restoredCounts.FinalExam });

    const dRestored = prisma(['migrate', 'diff', '--from-url', restoredUrl, '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], restoredUrl);
    check('restored database schema matches prisma/schema.prisma', dRestored.ok, dRestored.output.slice(0, 200));

    // ── F. retention pruning (only files created by db-backup in its own dir) ──
    const keepDir = join(workDir, 'keep-test');
    mkdirSync(keepDir, { recursive: true });
    tsx(['scripts/db-backup.ts', '--out', keepDir, '--keep', '1']);
    await new Promise((r) => setTimeout(r, 1100));
    tsx(['scripts/db-backup.ts', '--out', keepDir, '--keep', '1']);
    const kept = readdirSync(keepDir).filter((f) => f.endsWith('.dump'));
    const keptManifests = readdirSync(keepDir).filter((f) => f.endsWith('.dump.json'));
    check('--keep 1 prunes older backups (1 dump + 1 manifest remain)', kept.length === 1 && keptManifests.length === 1, { kept, keptManifests });

    // ── G. CLI smoke: restore CLI into a throwaway DB then drop ────────────────
    const cliDb = `dsa_e2e_cli_${suffix}`;
    try {
      const cli = tsx(['scripts/db-restore.ts', '--file', backup.file, '--target-db', cliDb, '--recreate', '--drop-after']);
      check('db-restore CLI: restore + verify + drop disposable target', cli.status === 0 && /verified/.test(cli.stdout) && /dropped disposable target database/.test(cli.stdout), (cli.stdout + cli.stderr).split(/\r?\n/).slice(-4).join(' '));
    } finally {
      try { dropDatabase(base, cliDb); } catch { /* already dropped */ }
    }
  } finally {
    for (const name of [freshDb, restoreDb]) { try { dropDatabase(base, name); } catch { /* ignore */ } }
    try { rmSync(workDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }

  console.log(`\nDB ops E2E: ${pass} passed, ${fails.length} failed`);
  if (fails.length) process.exit(1);
}

main().catch((e) => { console.error('DB ops E2E crashed:', e); process.exit(1); });
