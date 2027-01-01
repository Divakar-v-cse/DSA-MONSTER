# DSA MONSTER — Deployment Guide (Vercel + Node API host)

This repository is an npm-workspaces monorepo:

| Workspace | Stack | Production host |
|---|---|---|
| `apps/web` | Next.js 15 (App Router, React 19, Tailwind, Monaco) | **Vercel** |
| `apps/api` | NestJS 11 + Prisma 6 + PostgreSQL + Redis + local code-execution judge | Node 22 host (Render / Railway / Fly / VPS / Docker) |
| `apps/mobile` | Expo SDK 54 | Expo EAS (optional) |

## Why the API is not a Vercel Serverless Function

The NestJS API is a long-running stateful service:

- the coding judge (`/arena/.../run|submit`, `/tracks/.../run`, mastery tracing) spawns **child processes** and needs `python3`, `node`, `gcc`, `g++`, `javac`, `gdb`;
- Vercel Functions have no such toolchains, a read-only filesystem except `/tmp`, a short execution limit and a request/response model that cannot hold an execution trace session;
- multiplayer uses **Socket.IO WebSockets**, which do not run on Vercel Functions.

So: **the Next.js app is deployed to Vercel**, and `/api/v1/*` is proxied by Next.js rewrites (`API_INTERNAL_URL`) to the API host. The browser only ever talks to the Vercel domain, so cookies, CSRF and sessions work same-origin without CORS.

```
Browser ──► https://<project>.vercel.app  (Next.js on Vercel)
                │  rewrite /api/v1/:path*  (API_INTERNAL_URL)
                └──► https://<api-host>   (NestJS, long-running Node + Docker image)
                          ├── PostgreSQL (Neon / Supabase / RDS)
                          └── Redis (Upstash / Redis Cloud)
```

## 1. Vercel project (frontend)

Import `Divakar-v-cse/DSA-MONSTER`, branch `main`, and configure:

| Setting | Value |
|---|---|
| Framework Preset | `Next.js` |
| Root Directory | `apps/web` |
| Install Command | `cd ../.. && npm install` |
| Build Command | `cd ../.. && npm run build -w apps/web` |
| Output Directory | `.next` |
| Node.js Version | `22.x` |

`apps/web/vercel.json` already sets install/build/output and `X-Robots-Tag: noindex` on `/admin`.

Environment variables (Production + Preview):

| Variable | Example | Notes |
|---|---|---|
| `API_INTERNAL_URL` | `https://dsa-monster-api.onrender.com` | Public HTTPS URL of the API, **no trailing slash**. Read by `next.config.ts` rewrites at build time — set it before the first build; redeploy after changing. |
| `NEXT_PUBLIC_SOCKET_URL` | `https://dsa-monster-api.onrender.com` | Optional. Socket.IO origin for multiplayer (`apps/web/src/app/multiplayer/...`). |

## 2. API host (Render / Railway / Fly / any Docker host)

Build from the repository root using `apps/api/Dockerfile` (Node 22 + `python3`, `gcc`, `g++`, JDK so the judge works):

```bash
docker build -f apps/api/Dockerfile -t dsa-monster-api .
docker run -p 4000:4000 --env-file apps/api/.env dsa-monster-api
```

Or on a plain Node 22 host without Docker (install `python3`, `gcc`, `g++`, `openjdk` yourself, otherwise the judge reports the language as unavailable):

| Setting | Value |
|---|---|
| Build Command | `npm ci && npm run prisma:generate -w apps/api && npm run build -w apps/api` |
| Start Command | `npm run start:prod -w apps/api` (`node apps/api/dist/main.js`) |
| Health check | `GET /api/v1/health` |

> `prisma generate` is wired into `apps/api` `postinstall`, `build` and `typecheck`, and into the root `build` script, so `@prisma/client` types (`Role`, `SubmissionStatus`, `ProgressStatus`, models) always exist before TypeScript runs. That was the cause of the “has no exported member” errors on a fresh Vercel build.

### API environment variables

| Variable | Required | Example / notes |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL URL. On serverless DBs use the **pooled** URL, e.g. Neon `postgresql://u:p@ep-xxx-pooler.region.aws.neon.tech/dsa?sslmode=require`. |
| `JWT_SECRET` | yes | Long random string (student session signing). |
| `JWT_EXPIRES_IN` | no | default `7d`. |
| `WEB_ORIGIN` | yes | Public URL of the Vercel site, comma-separated list allowed, e.g. `https://dsa-monster.vercel.app`. Drives CORS. |
| `PORT` | host-defined | `4000` by default; Render/Railway inject it. |
| `REDIS_URL` | recommended | Redis for leaderboard/multiplayer/queues (Upstash `rediss://...`). |
| `ADMIN_SETUP_SECRET` | for admin portal | 16+ chars, **no `#`**. Only checked while no admin exists (one-time owner setup at `/admin/login`). Remove/rotate after the owner is created. |
| `ADMIN_SESSION_TTL_MS` / `ADMIN_IDLE_MS` | no | default `28800000` (8 h) / `1800000` (30 min). |
| `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` | optional | AI mentor (OpenAI-compatible endpoint). |
| `JUDGE0_URL`, `JUDGE0_API_KEY` | optional | If set, code runs on a Judge0 cluster instead of the local sandbox. Leave empty to use the bundled judge inside the container. |
| `DSA_PYTHON_BIN` | optional | Override the python binary used by the local sandbox. |

### Database setup (first deploy — Prisma migrations)

The repository carries a Prisma migration history in `apps/api/prisma/migrations`; the first migration
(`20261231000000_baseline`) describes the complete schema.

```bash
# from the repository root, DATABASE_URL pointing at the production database
npm run prisma:generate
npm run db:migrate        # pre-backup → prisma migrate deploy → drift check (never drops or resets data)
npm run db:seed           # ONLY on a brand-new empty database: languages, lessons, arena problems, demo accounts
```

- **Existing database created earlier with `db push`**: register the baseline once without touching data —
  `cd apps/api && npx prisma migrate resolve --applied 20261231000000_baseline` — then `npm run db:migrate`.
- Never run `prisma migrate reset`, `prisma db push` or `db:seed` against production afterwards. Full workflow in section 5.

## 3. Local verification (same steps Vercel runs)

```bash
npm install                              # runs apps/api postinstall → prisma generate
(cd apps/api && npx prisma validate)   # reads DATABASE_URL from apps/api/.env
npm run prisma:generate
npm run typecheck                        # api (tsc --noEmit) + web (tsc --noEmit)
npm run build                            # api (prisma generate + nest build) + web (next build)
```

## 4. Known constraints on Vercel

- Multiplayer (Socket.IO) needs a WebSocket-capable host (the API host); the Vercel site only serves the UI.
- `apps/mobile` is not deployed to Vercel; it is an Expo app.
- Long judge jobs are bounded by the API host's request timeout (Render free tier ~100 s is enough for the 3–10 s test limits).


## 5. Database migrations, backups & restore

Scripts live in `scripts/` (`db-utils.ts`, `db-validate.ts`, `db-migrate.ts`, `db-backup.ts`, `db-restore.ts`, `e2e-db-ops.ts`).
They read `DATABASE_URL` from the environment or `apps/api/.env`, use local `pg_dump`/`pg_restore`/`psql` when present and otherwise
run them inside the `dsa-postgres` Docker container (`DSA_PG_CONTAINER` to override).

### 5.1 Migrations

| Purpose | Command |
|---|---|
| Validate schema, migration status, drift and a fresh replay on a throwaway shadow DB | `npm run db:validate` |
| Deploy pending migrations safely (pre-backup → `prisma migrate deploy` → status + drift check) | `npm run db:migrate` |
| Same without the pre-backup | `npx tsx scripts/db-migrate.ts --no-backup` |
| Status only | `cd apps/api && npx prisma migrate status` |
| Create a new migration (development only) | `cd apps/api && npx prisma migrate dev --name <change>` |
| Mark an existing pre-migration database as baseline | `cd apps/api && npx prisma migrate resolve --applied 20261231000000_baseline` |

Production rules enforced by `db-migrate.ts`: it **only** calls `migrate deploy` (applies pending files, never drops),
it **stops** if `migrate status` reports drift, it takes a verified backup before applying anything, and after deploying it
proves the live schema equals `prisma/schema.prisma` (`migrate diff --exit-code`). `migrate reset`, `db push` and `db:seed`
are never invoked by any of these scripts. Review every new `migration.sql` before merging; additive changes are safe,
destructive ones (DROP/ALTER TYPE) need a backup + restore drill first.

### 5.2 Backups

```bash
npm run db:backup                                   # → ./backups/dsa-monster-<UTC>.dump + .dump.json manifest
npm run db:backup -- --out D:\\dsa-backups --keep 14   # custom folder, prune to the newest 14 dumps
```

Each run takes a read-only `pg_dump -Fc` (compressed custom format, `--no-owner --no-privileges`), re-reads the archive with
`pg_restore --list` to prove it is intact, and writes a manifest with size, SHA-256, archive entry count and row counts of 24 key
tables (`User`, `Admin`, `TrackProgress`, `ArenaSubmission`, …). `--keep N` prunes only `dsa-monster-*.dump` files this script
created in that folder. `backups/` and `*.dump` are gitignored.

**Automated schedules**

- Linux cron (daily 02:15): `15 2 * * * cd /srv/dsa-monster && npx tsx scripts/db-backup.ts --out /var/backups/dsa --keep 14 >> /var/log/dsa-backup.log 2>&1`
- Windows Task Scheduler (daily): Program `powershell.exe`, arguments `-NoProfile -Command "Set-Location C:\srv\dsa-monster; npx tsx scripts/db-backup.ts --out D:\backups\dsa --keep 14"`
- Hosted PostgreSQL (Neon / Supabase / RDS): keep the provider's automated snapshots + point-in-time recovery enabled as the primary
  mechanism and run this script for portable logical exports (e.g. before a risky migration or release).

**Retention recommendation**: 7 daily, 4 weekly (copy one daily per week), 12 monthly; follow 3-2-1 (3 copies, 2 media, 1 off-site).
Backups contain personal data: encrypt at rest (age/gpg, or the storage provider's SSE), restrict bucket/role access, never commit
them, never paste dumps into tickets or chat, and re-test a restore quarterly.

### 5.3 Restore

Always restore into a **new** database and verify before switching production:

```bash
# 1) drill: restore into a disposable database on the same server
npx tsx scripts/db-restore.ts --file backups/dsa-monster-<ts>.dump --target-db dsa_restore_check --recreate
#    → prints "verified  all key-table row counts match the backup manifest" and exits 0

# 2) switch: restore into a fresh production database, then repoint DATABASE_URL
npx tsx scripts/db-restore.ts --file <dump> --target-url postgresql://user:pass@host:5432/dsa_monster_restored
# 3) verify the restored database against the Prisma schema, then update DATABASE_URL and restart the API
npx tsx scripts/db-validate.ts --url postgresql://user:pass@host:5432/dsa_monster_restored
```

Restoring over the database named in `DATABASE_URL` is refused unless `--force` is passed; `pg_restore` runs with
`--single-transaction --exit-on-error`, so a failed restore leaves the target unchanged. `--drop-after` removes a disposable
`--target-db` once verified.

**Restore verification checklist**: exit code 0 · counts match the manifest · `_prisma_migrations` lists the baseline ·
`db-validate --url <restored>` passes (schema drift + fresh replay) · API `/health` returns `database: up` · a known student and the
owner can sign in · a known Arena submission and TrackProgress row are visible in the admin portal.

### 5.4 Automated test

`npm run db:ops-test` (25 checks): baseline migration on a clean database, idempotent re-deploy, schema-equivalence diff,
safe `db-migrate` on the configured database, backup + manifest, restore refusals, restore into a disposable database with row-count
comparison, preservation of students / progress / Arena submissions / owner, retention pruning and the restore CLI. Disposable
`dsa_e2e_*` databases are dropped afterwards.

## 6. Final exams & certificates (G2)

- Optional e-mail delivery: `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_SECURE` ("true" for 465), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. Unset → issuance still succeeds and the certificate records `emailStatus=SKIPPED`. Manual send/retry: admin → Certificates → Manage → Send / retry (cap `CERT_EMAIL_MAX_ATTEMPTS`, default 5; failures stored as `FAILED` + `emailLastError`). Verify the SMTP integration without real credentials: `npm run check:email` (local mock SMTP server).
- Admin exam editor: portal → Examinations (`/admin/exams`): create / edit / publish / unpublish / archive / restore exam definitions (MCQ, OUTPUT, DEBUG, CODING); server-side validation (3–60 questions, points 1–20, ≥ 1 coding + ≥ 1 theory, total ≥ 3 pts, language checks, Arena problem existence); audit actions `exam.*`. Correct answers are only returned to authenticated admins.
- Migrations: `20270101050255_final_exams_certificates` (exams + certificates), `exam_archive_and_email_delivery` (archivedAt, email fields), `exam_scope_not_unique` (several exams may share a certificate scope; the certificate stays unique per student+scope).
- PDF visual QA: `qa/cert-sample-track.png` / `qa/cert-sample-dsa.png` are rasterised from the generated PDFs (pdf-to-png-converter) and were inspected for layout.


- Migration `20270101050255_final_exams_certificates` adds `FinalExam`, `FinalExamQuestion`, `FinalExamAttempt`, `Certificate`, `CertificateEvent`.
- Seed the exam definitions after migrating (idempotent, never touches users/progress/certificates):
  \`npm run seed:exams\` (script `scripts/seed-final-exams.ts`, content in `apps/api/prisma/data/final-exams.ts`).
- Env: \`PUBLIC_WEB_URL\` = public web origin used in certificate verification URLs / QR codes (defaults to the first \`WEB_ORIGIN\`).
  \`CERT_STORAGE_DIR\` = directory on the API host where generated PDFs are written (default \`apps/api/storage/certificates\`, gitignored, not web-served; \`GET /api/v1/verify/:code/pdf\` only serves VALID certificates).
- Public verification page: \`https://<web>/verify/<code>\`; API: \`GET /api/v1/verify/:code\` (returns minimal public fields only).
- Admin management: portal → Certificates (search, inspect, revoke / reinstate with mandatory reason, immutable event history + admin audit log).
- Test: \`npm run e2e:certificates\` (58 checks: eligibility, attempts, expiry, grading via the real judge, issuance, duplicate prevention, public verification, PDF, QR decode, admin auth/CSRF, revoke/reinstate, DSA certificate, data preservation).
