/**
 * Database restore — pg_restore into an explicit target, then verification.
 *
 *   npx tsx scripts/db-restore.ts --file backups/dsa-monster-20261231-101500.dump \
 *        ( --target-url postgresql://user:pass@host:5432/target_db | --target-db <name> [--recreate] )
 *        [--force] [--drop-after] [--json]
 *
 * Safety rules:
 *  - A target is mandatory. The script refuses to restore over the database named in DATABASE_URL
 *    (apps/api/.env) unless --force is given, and it never drops the configured database.
 *  - --target-db creates a NEW database on the same server (refuses if it exists unless --recreate).
 *  - pg_restore runs with --exit-on-error --single-transaction, so a failed restore leaves nothing half-applied.
 *  - After restoring, row counts of the key tables are compared with the .json manifest written by
 *    db-backup.ts; any mismatch exits non-zero. --drop-after removes the disposable target afterwards.
 */
import { existsSync, readFileSync } from 'node:fs';
import {
  createDatabase, databaseUrl, diffCounts, dropDatabase, parseDbUrl, pgRestore, pgRestoreList, psql, redact,
  tableCounts, withDatabase,
} from './db-utils';
import type { BackupManifest } from './db-backup';

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

export function runRestore(opts: { file: string; targetUrl?: string; targetDb?: string; recreate?: boolean; force?: boolean; dropAfter?: boolean }) {
  const base = parseDbUrl(databaseUrl());
  let target;
  let disposable = false;
  if (opts.targetUrl) {
    target = parseDbUrl(opts.targetUrl);
  } else if (opts.targetDb) {
    createDatabase(base, opts.targetDb, !!opts.recreate);
    target = parseDbUrl(withDatabase(base.url, opts.targetDb));
    disposable = true;
  } else {
    throw new Error('A target is required: --target-url <url> or --target-db <new database name>');
  }
  if (!existsSync(opts.file)) throw new Error('Dump file not found: ' + opts.file);
  if (target.database === base.database && !opts.force) {
    throw new Error(`Refusing to restore over the configured database "${base.database}". Use --target-db <name> for a disposable target, or pass --force if you really mean it.`);
  }

  const toc = pgRestoreList(opts.file);
  if (toc < 10) throw new Error(`archive has only ${toc} entries — not a valid dump`);
  pgRestore(target, opts.file);

  const manifest: BackupManifest | null = existsSync(opts.file + '.json') ? JSON.parse(readFileSync(opts.file + '.json', 'utf8')) : null;
  const counts = tableCounts(target);
  const mismatches = manifest ? diffCounts(manifest.counts, counts) : [];
  const migrationsApplied = Number(psql(target, `SELECT count(*) FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`));
  const result = { target: redact(target.url), archiveEntries: toc, manifest: !!manifest, counts, mismatches, migrationsApplied, dropped: false };
  if (opts.dropAfter && disposable) {
    dropDatabase(base, target.database);
    result.dropped = true;
  }
  return result;
}

if (require.main === module) {
  try {
    const file = arg('file');
    if (!file) throw new Error('--file <path.dump> is required');
    const r = runRestore({ file, targetUrl: arg('target-url'), targetDb: arg('target-db'), recreate: flag('recreate'), force: flag('force'), dropAfter: flag('drop-after') });
    if (flag('json')) {
      console.log(JSON.stringify(r, null, 2));
    } else {
      console.log(`Restore OK  ${r.target}`);
      console.log(`  archive entries ${r.archiveEntries} · applied migrations ${r.migrationsApplied}`);
      console.log(`  rows  User=${r.counts.User} Admin=${r.counts.Admin} TrackProgress=${r.counts.TrackProgress} ArenaSubmission=${r.counts.ArenaSubmission} ArenaProblem=${r.counts.ArenaProblem}`);
      if (!r.manifest) console.log('  note  no manifest next to the dump — counts not compared');
      if (r.mismatches.length) console.log('  MISMATCH vs manifest: ' + r.mismatches.join(', '));
      else if (r.manifest) console.log('  verified  all key-table row counts match the backup manifest');
      if (r.dropped) console.log('  dropped disposable target database');
    }
    if (r.mismatches.length) process.exit(1);
  } catch (e) {
    console.error('Restore FAILED:', (e as Error).message);
    process.exit(1);
  }
}
