/**
 * Database backup — custom-format pg_dump + integrity manifest.
 *
 *   npx tsx scripts/db-backup.ts [--out <dir>] [--keep <n>] [--label <name>] [--url <postgres url>]
 *
 * - Read-only against the database (pg_dump). Never modifies or locks data beyond a normal snapshot.
 * - Writes  <out>/dsa-monster[-label]-<UTC timestamp>.dump  and a .json manifest next to it with
 *   size, sha256, pg_restore table-of-contents entry count and row counts of the key tables
 *   (used by db-restore.ts to prove the restored copy is complete).
 * - The archive is re-read with `pg_restore --list` before the backup is reported as successful.
 * - --keep N prunes only older dsa-monster-*.dump files created by this script in the same directory.
 * - Backups contain personal data: the output directory (default ./backups) is gitignored. Store copies
 *   encrypted, off-site, and never commit them.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  databaseUrl, diffCounts, parseDbUrl, pgDump, pgRestoreList, redact, REPO_ROOT, sha256, stamp, tableCounts,
} from './db-utils';

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

export type BackupManifest = {
  format: 'dsa-monster-backup/1';
  createdAt: string;
  database: string;
  host: string;
  file: string;
  sizeBytes: number;
  sha256: string;
  tocEntries: number;
  counts: Record<string, number>;
  driftDuringBackup: string[];
};

export function runBackup(opts: { outDir?: string; label?: string; url?: string } = {}): { file: string; manifest: BackupManifest } {
  const url = databaseUrl(opts.url);
  const target = parseDbUrl(url);
  const outDir = opts.outDir ? opts.outDir : join(REPO_ROOT, 'backups');
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

  const before = tableCounts(target);
  const dump = pgDump(target);
  const name = `dsa-monster${opts.label ? '-' + opts.label.replace(/[^a-z0-9_-]/gi, '') : ''}-${stamp()}.dump`;
  const file = join(outDir, name);
  writeFileSync(file, dump);

  let tocEntries = 0;
  try {
    tocEntries = pgRestoreList(file);
    if (tocEntries < 10) throw new Error(`archive looks empty (${tocEntries} TOC entries)`);
  } catch (e) {
    try { rmSync(file, { force: true }); } catch { /* ignore */ }
    throw new Error(`backup verification failed, archive removed: ${(e as Error).message}`);
  }

  const after = tableCounts(target);
  const manifest: BackupManifest = {
    format: 'dsa-monster-backup/1',
    createdAt: new Date().toISOString(),
    database: target.database,
    host: `${target.host}:${target.port}`,
    file: name,
    sizeBytes: statSync(file).size,
    sha256: sha256(dump),
    tocEntries,
    counts: before,
    driftDuringBackup: diffCounts(before, after),
  };
  writeFileSync(file + '.json', JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return { file, manifest };
}

function prune(outDir: string, keep: number): string[] {
  if (!(keep > 0)) return [];
  const dumps = readdirSync(outDir).filter((f) => /^dsa-monster(-[a-z0-9_-]+)?-\d{8}-\d{6}\.dump$/i.test(f)).sort().reverse();
  const removed: string[] = [];
  for (const old of dumps.slice(keep)) {
    rmSync(join(outDir, old), { force: true });
    rmSync(join(outDir, old + '.json'), { force: true });
    removed.push(old);
  }
  return removed;
}

if (require.main === module) {
  try {
    const outDir = arg('out') || join(REPO_ROOT, 'backups');
    const keep = Number(arg('keep', '0'));
    const { file, manifest } = runBackup({ outDir, label: arg('label') });
    const removed = prune(outDir, keep);
    if (flag('json')) {
      console.log(JSON.stringify({ file, ...manifest, pruned: removed }, null, 2));
    } else {
      console.log(`Backup OK  ${file}`);
      console.log(`  source     ${redact(databaseUrl(arg('url')))}`);
      console.log(`  size       ${(manifest.sizeBytes / 1024).toFixed(1)} KiB · ${manifest.tocEntries} archive entries · sha256 ${manifest.sha256.slice(0, 16)}…`);
      console.log(`  key rows   User=${manifest.counts.User} Admin=${manifest.counts.Admin} TrackTopic=${manifest.counts.TrackTopic} ArenaProblem=${manifest.counts.ArenaProblem} ArenaSubmission=${manifest.counts.ArenaSubmission} TrackProgress=${manifest.counts.TrackProgress}`);
      if (manifest.driftDuringBackup.length) console.log(`  note       rows changed while dumping (live traffic): ${manifest.driftDuringBackup.join(', ')}`);
      if (removed.length) console.log(`  pruned     ${removed.join(', ')}`);
      console.log(`  manifest   ${file}.json`);
    }
  } catch (e) {
    console.error('Backup FAILED:', (e as Error).message);
    process.exit(1);
  }
}
