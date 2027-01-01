/**
 * Shared helpers for the database operations scripts (backup / restore / migrate / validate).
 *
 * - Reads DATABASE_URL from the environment or apps/api/.env (never logs the password).
 * - Uses local pg_dump / pg_restore / psql when they are on PATH, otherwise falls back to running them
 *   inside the Postgres Docker container (DSA_PG_CONTAINER, default "dsa-postgres").
 * - Nothing here ever runs `prisma migrate reset`, `db push`, DROP or TRUNCATE on the configured database.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const REPO_ROOT = resolve(__dirname, '..');
export const API_DIR = join(REPO_ROOT, 'apps', 'api');
export const SCHEMA_PATH = join(API_DIR, 'prisma', 'schema.prisma');
const CONTAINER = process.env.DSA_PG_CONTAINER || 'dsa-postgres';
const MAX_BUFFER = 1024 * 1024 * 1024;

export type DbTarget = { url: string; user: string; password: string; host: string; port: string; database: string };

export function readApiEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  const file = join(API_DIR, '.env');
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

export function databaseUrl(override?: string): string {
  const url = override || process.env.DATABASE_URL || readApiEnv().DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set (environment or apps/api/.env)');
  return url;
}

export function parseDbUrl(url: string): DbTarget {
  const u = new URL(url);
  return {
    url,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    host: u.hostname,
    port: u.port || '5432',
    database: u.pathname.replace(/^\//, ''),
  };
}

export function withDatabase(url: string, database: string): string {
  const u = new URL(url);
  u.pathname = '/' + database;
  return u.toString();
}

export function redact(url: string): string {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.username}:***@${u.host}${u.pathname}`;
  } catch {
    return '<invalid url>';
  }
}

export function sha256(buf: Buffer | string): string {
  return createHash('sha256').update(buf).digest('hex');
}

let _localPg: boolean | null = null;
export function hasLocalPg(): boolean {
  if (_localPg === null) {
    const r = spawnSync('pg_dump', ['--version'], { encoding: 'utf8' });
    _localPg = r.status === 0;
  }
  return _localPg;
}

function pgEnv(t: DbTarget): NodeJS.ProcessEnv {
  return { ...process.env, PGPASSWORD: t.password, PGSSLMODE: process.env.PGSSLMODE || 'prefer' };
}

function docker(args: string[], input?: Buffer | string): Buffer {
  return execFileSync('docker', ['exec', ...(input !== undefined ? ['-i'] : []), ...args], {
    input,
    maxBuffer: MAX_BUFFER,
  }) as Buffer;
}

/** Run a single SQL statement / query with psql and return trimmed text output. */
export function psql(t: DbTarget, sql: string, opts: { database?: string } = {}): string {
  const db = opts.database || t.database;
  const args = ['-v', 'ON_ERROR_STOP=1', '-X', '-q', '-t', '-A', '-c', sql];
  if (hasLocalPg()) {
    const out = execFileSync('psql', ['-h', t.host, '-p', t.port, '-U', t.user, '-d', db, ...args], { env: pgEnv(t), encoding: 'utf8', maxBuffer: MAX_BUFFER });
    return out.trim();
  }
  const out = docker(['-e', `PGPASSWORD=${t.password}`, CONTAINER, 'psql', '-h', '127.0.0.1', '-U', t.user, '-d', db, ...args]);
  return out.toString('utf8').trim();
}

/** Create a database on the same server (refuses if it already exists unless recreate=true). */
export function createDatabase(base: DbTarget, name: string, recreate = false): void {
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error('Unsafe database name: ' + name);
  if (name === base.database) throw new Error('Refusing to create/drop the configured database: ' + name);
  const admin = { ...base, database: 'postgres' };
  if (recreate) psql(admin, `DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`, { database: 'postgres' });
  psql(admin, `CREATE DATABASE "${name}"`, { database: 'postgres' });
}

export function dropDatabase(base: DbTarget, name: string): void {
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error('Unsafe database name: ' + name);
  if (name === base.database) throw new Error('Refusing to drop the configured database: ' + name);
  psql({ ...base, database: 'postgres' }, `DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`, { database: 'postgres' });
}

/** pg_dump custom format (compressed, restorable with pg_restore). Returns the dump bytes. */
export function pgDump(t: DbTarget): Buffer {
  const flags = ['-Fc', '-Z', '6', '--no-owner', '--no-privileges', '--encoding=UTF8'];
  if (hasLocalPg()) {
    return execFileSync('pg_dump', ['-h', t.host, '-p', t.port, '-U', t.user, '-d', t.database, ...flags], { env: pgEnv(t), maxBuffer: MAX_BUFFER }) as Buffer;
  }
  return docker(['-e', `PGPASSWORD=${t.password}`, CONTAINER, 'pg_dump', '-h', '127.0.0.1', '-U', t.user, '-d', t.database, ...flags]);
}

/** Restore a custom-format dump into the target database. Uses --exit-on-error so partial restores fail loudly. */
export function pgRestore(t: DbTarget, dumpPath: string): void {
  const flags = ['--no-owner', '--no-privileges', '--exit-on-error', '--single-transaction'];
  if (hasLocalPg()) {
    execFileSync('pg_restore', ['-h', t.host, '-p', t.port, '-U', t.user, '-d', t.database, ...flags, dumpPath], { env: pgEnv(t), maxBuffer: MAX_BUFFER });
    return;
  }
  const inside = `/tmp/${Date.now()}-restore.dump`;
  execFileSync('docker', ['cp', dumpPath, `${CONTAINER}:${inside}`], { maxBuffer: MAX_BUFFER });
  try {
    docker(['-e', `PGPASSWORD=${t.password}`, CONTAINER, 'pg_restore', '-h', '127.0.0.1', '-U', t.user, '-d', t.database, ...flags, inside]);
  } finally {
    try { execFileSync('docker', ['exec', CONTAINER, 'rm', '-f', inside]); } catch { /* best effort */ }
  }
}

/** List the archive table-of-contents entries; throws when the dump is unreadable. */
export function pgRestoreList(dumpPath: string): number {
  if (hasLocalPg()) {
    const out = execFileSync('pg_restore', ['-l', dumpPath], { encoding: 'utf8', maxBuffer: MAX_BUFFER });
    return out.split(/\r?\n/).filter((l) => l && !l.startsWith(';')).length;
  }
  const inside = `/tmp/${Date.now()}-list.dump`;
  execFileSync('docker', ['cp', dumpPath, `${CONTAINER}:${inside}`]);
  try {
    const out = docker([CONTAINER, 'pg_restore', '-l', inside]).toString('utf8');
    return out.split(/\r?\n/).filter((l) => l && !l.startsWith(';')).length;
  } finally {
    try { execFileSync('docker', ['exec', CONTAINER, 'rm', '-f', inside]); } catch { /* best effort */ }
  }
}

/** Run a Prisma CLI command in apps/api with an explicit DATABASE_URL. Returns stdout+stderr. */
export function prisma(args: string[], url: string): { ok: boolean; output: string } {
  const env = { ...process.env, DATABASE_URL: url, CHECKPOINT_DISABLE: '1' };
  const r = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['prisma', ...args], { cwd: API_DIR, env, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: MAX_BUFFER });
  return { ok: r.status === 0, output: `${r.stdout || ''}${r.stderr || ''}`.trim() };
}

/** Tables whose row counts are compared between a backup and its restore. */
export const COUNT_TABLES = [
  'User', 'Admin', 'AdminSession', 'AdminAuditLog', 'Language', 'World', 'TrackModule', 'TrackTopic', 'TrackProblem',
  'TrackProgress', 'TopicCompletion', 'ArenaProblem', 'ArenaTestCase', 'ArenaSubmission', 'Submission', 'TrackSubmission',
  'MasterySubmission', 'MasteryExam', 'MasteryExamAttempt', 'Problem', 'TestCase', 'Achievement', 'UserAchievement', 'Room',
  'FinalExam', 'FinalExamQuestion', 'FinalExamAttempt', 'Certificate', 'CertificateEvent',
];

export function tableCounts(t: DbTarget): Record<string, number> {
  const cols = COUNT_TABLES.map((name) => `'${name}', (SELECT count(*) FROM "${name}")`).join(', ');
  const json = psql(t, `SELECT json_build_object(${cols})::text`, { database: t.database });
  const raw = JSON.parse(json) as Record<string, number>;
  const out: Record<string, number> = {};
  for (const k of COUNT_TABLES) out[k] = Number(raw[k] ?? 0);
  return out;
}

export function diffCounts(a: Record<string, number>, b: Record<string, number>): string[] {
  const out: string[] = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if ((a[k] ?? 0) !== (b[k] ?? 0)) out.push(`${k}: ${a[k] ?? 0} -> ${b[k] ?? 0}`);
  }
  return out;
}

export function stamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
}
