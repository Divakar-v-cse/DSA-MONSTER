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


## 7. G3 — authentication: email verification, password recovery, session security

**Migrations** (additive, applied with `npm run db:migrate`): `20270101054827_g3_email_verification_password_reset` (User.emailVerified/emailVerifiedAt/tokenVersion + AuthToken table) and `20270101055600_g3_backfill_legacy_users_verified` (data migration: every account that existed before verification is marked verified — new registrations start unverified).

**Flow**
- Register → student created with `emailVerified=false`; a 256-bit verification token is generated, only its SHA-256 hash is stored (`AuthToken`, 24 h expiry, single use). Verification e-mail links to `${PUBLIC_WEB_URL}/verify-email?token=…`.
- `POST /api/v1/auth/verify-email/confirm {token}` → marks verified; invalid `TOKEN_INVALID`, reused `TOKEN_USED`, expired `TOKEN_EXPIRED`.
- `POST /api/v1/auth/verify-email/request` (signed in) → resend, max 3 per account / 15 min (429 after that).
- `POST /api/v1/auth/forgot-password {email}` → **always** the same generic 200 message (no enumeration); internal limits 10/IP and 3/e-mail per 15 min; reset token 30 min, single use, hash stored only.
- `POST /api/v1/auth/reset-password {token, password}` → weak/common password rejected (`PASSWORD_TOO_WEAK`), same-as-current rejected (`PASSWORD_REUSED`), token consumed once, `tokenVersion` incremented → **every existing JWT is rejected** by the guard, security-notice e-mail sent. Tokens are never written to logs.
- Verification is a soft status (profile chip + `/verify-email` page); it does not block learning/Arena so existing students keep working. Student JWT cookies are HttpOnly + SameSite=Lax (+ Secure in production). Admin portal keeps its own cookie, CSRF token, lockout and audit log.
- Pages: `/verify-email`, `/forgot-password`, `/reset-password`, "Forgot password?" on `/login`, verified/unverified chip on `/profile`.

**SMTP + DNS requirements** (required for any real e-mail delivery; without `SMTP_HOST`/`SMTP_FROM` everything still works and mails are skipped):
`SMTP_HOST`, `SMTP_PORT` (587 STARTTLS or 465 implicit TLS), `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (e.g. `DSA MONSTER <no-reply@your-domain>`), `PUBLIC_WEB_URL` (must be the public https web origin so links/QR codes resolve).
DNS for the sending domain: SPF (`v=spf1 include:<provider> ~all`), DKIM (provider keys), DMARC (`v=DMARC1; p=quarantine; rua=mailto:…`), and a verified From domain. Prefer the provider's SMTP relay with STARTTLS.

**Tests**: `npm run e2e:auth` (40 checks) needs a capture SMTP server: start the API with `SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_FROM="DSA MONSTER <no-reply@dsamonster.test>"`, then run `npx tsx scripts/e2e-auth-g3.ts` (it hosts the mock SMTP on 2525 and reads the real e-mails). Browser UX: `node qa/shot-auth-g3.mjs`.


## 8. G4 — production reliability & deployment readiness

### 8.1 Shared rate limiting (Redis)
All auth throttling now uses one Redis-backed sliding window (`src/ratelimit`) with an atomic Lua script, so every API replica sees the same counters — a client cannot get extra attempts by hitting another instance. Keys are `rl:<name>:<key>` with a TTL equal to the window.

| Bucket | Key | Limit | Env |
|---|---|---|---|
| Student login | IP | 120 / 5 min | `AUTH_RATE_LOGIN_MAX` |
| Student register | IP | 80 / 10 min | `AUTH_RATE_REGISTER_MAX` |
| Verification resend | user | 3 / 15 min | — |
| Forgot password (per IP) | IP | 10 / 15 min | — |
| Forgot password (per e-mail) | e-mail | 3 / 15 min | — |
| Reset password attempts | IP | 20 / 15 min | — |
| Admin login | IP | 12 / 5 min (reset on success) | — |
| Admin setup | IP | 8 / 10 min | — |
| Admin PIN change | admin | 10 / 5 min | — |

If Redis is unreachable the limiter degrades to a per-process window (still enforced, never fail-open) and `/health` reports `rateLimit.store: "memory"`; it reconnects automatically. Verified by `npm run e2e:fallback` (stops and restarts the `dsa-redis` container).

### 8.2 Sessions
- Every login/registration creates a `UserSession` row and a JWT bound to it (`jti`). The auth guard requires a live, non-revoked, non-expired session **and** the matching `tokenVersion`.
- `GET /api/v1/auth/sessions` (list, marks the current device), `POST /auth/sessions/:id/revoke`, `POST /auth/sessions/revoke-others`, `POST /auth/signout-everywhere` (revokes all sessions and bumps `tokenVersion`), `POST /auth/logout` (revokes the current session server-side).
- Password reset revokes all sessions + bumps `tokenVersion` (existing G3 behaviour) and sends the security-notice e-mail. A sign-in from an unseen (IP, browser) pair sends a security notice.
- Student UI: `/security` (linked from the profile) — device list, revoke one, sign out other devices, sign out everywhere.
- Deploying G4 invalidates JWTs issued before it (they have no `jti`); students simply sign in again. Accounts, progress, certificates are untouched.

### 8.3 SMTP production readiness
`SMTP_HOST`, `SMTP_PORT` (587 STARTTLS / 465 implicit TLS), `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_REQUIRE_TLS` (default true on 587), `SMTP_TLS_REJECT_UNAUTHORIZED` (default true), `SMTP_TLS_SERVERNAME`. Nothing is hardcoded.
- Health check: `GET /api/v1/portal/system/status` (admin) performs a live SMTP `verify()` (connect + STARTTLS + auth + NOOP) and returns `email.verify.ok`. `/health` only reports `email.configured`.
- Delivery failures: certificate e-mails go through the job queue (8.4) with bounded exponential retries; the last SMTP error is stored on the certificate (`emailLastError`) and shown in the admin certificate view.
- DNS for the sending domain: SPF (`v=spf1 include:<provider> ~all`), DKIM (provider keys, published as CNAME/TXT), DMARC (`v=DMARC1; p=quarantine; rua=mailto:dmarc@your-domain`), plus a verified From domain/return-path at the provider. Use the provider's SMTP relay with STARTTLS on 587.
- **Not verified against a real provider in this repo's test runs** — only against a local mock SMTP server. Real deliverability, DNS and reputation remain an operator step.

### 8.4 Background jobs (Redis queue)
`src/jobs` implements a small reliable queue on Redis: `jobs:ready` (list, BRPOP by whichever replica is free), `jobs:delayed` (zset for retry backoff), `jobs:processing`, `jobs:dead` (dead-letter list, last 500) and `jobs:data:<id>` (record, 7 days). Handlers are registered per type — currently `certificate.email`.
- Certificate issuance **enqueues** the e-mail when SMTP is configured (dedupe key `jobs:dedupe:cert-email:<certId>` so the same certificate is never queued twice); without SMTP it is recorded as `SKIPPED`. Issuance never depends on e-mail or on the queue: if Redis is down the API falls back to inline delivery.
- Retries: exponential backoff from `JOB_RETRY_BASE_MS` (default 15 s), capped at 10 min, at most `CERT_EMAIL_MAX_ATTEMPTS` (default 5) deliveries; then the job moves to the dead-letter list and the certificate is marked `FAILED` with `emailLastError`.
- Idempotency: the handler skips certificates already `SENT` or revoked, and a per-job Redis lock prevents two replicas from processing the same job.
- Operators: `GET /api/v1/portal/system/jobs` (stats + dead letters), `POST /api/v1/portal/system/jobs/:id/replay` (re-queues with a fresh attempt budget, audited as `system.job_replayed`), `POST /api/v1/portal/certificates/:id/email/queue` (queue/retry via the queue; duplicate-safe).

### 8.5 Observability
- Structured JSON logs (one line per event) with `ts, level, context, msg, requestId`; one `msg:"request"` line per HTTP request (method, path without query, status, durationMs). Secrets, tokens, cookies, PINs and e-mail addresses are redacted/masked before logging.
- `x-request-id`: accepted from the client when present (8+ chars), generated otherwise, echoed on the response and included in error bodies and logs.
- Unhandled errors are logged with stack server-side and answered with a generic 500 `{statusCode, code:"INTERNAL_ERROR", message, requestId}`; `HttpException` bodies keep their existing shape plus `requestId`.
- Probes: `GET /api/v1/health` (liveness + summary incl. `rateLimit.store`, `jobs.store`, `email.configured`), `/health/live`, `/health/ready` (200 `ready`/`degraded`, 503 when the database is down). Toolchain availability is cached (`SANDBOX_AVAILABILITY_TTL_MS`, default 60 s) so probes are cheap; judge runs are never cached.

### 8.6 Deployment checklist
| Piece | What to do | Status in this repo |
|---|---|---|
| Web (Vercel) | Root Directory `apps/web`, install `cd ../.. && npm install`, build `cd ../.. && npm run build -w apps/web`, env `API_INTERNAL_URL` = public API URL, `NEXT_PUBLIC_SOCKET_URL` | Local production build verified; cloud deploy not re-run here |
| API (Node/Docker) | `npm run build -w apps/api` then `node apps/api/dist/main.js`, or `docker build -f apps/api/Dockerfile -t dsa-monster-api .` | Node build + run verified locally; Dockerfile updated to ship `apps/api/assets` and a `/app/storage` volume |
| PostgreSQL | `npm run db:migrate` (backup → `prisma migrate deploy` → drift check). Never `db push`/`migrate reset` | 6 migrations applied, `prisma migrate status` up to date |
| Redis | `REDIS_URL` required for shared limits + jobs | Verified (incl. outage/fallback test) |
| Certificate storage | Persistent disk/volume mounted at `CERT_STORAGE_DIR` (default `apps/api/storage/certificates`); never under the web root | Verified (git-ignored, not web-served) |
| Env + CORS | `WEB_ORIGIN` = web origin(s); `PUBLIC_WEB_URL` for e-mail links | Verified (allowed origin reflected, unknown origin not) |
| WebSocket | Socket.IO on the API origin; `NEXT_PUBLIC_SOCKET_URL` | Handshake verified; note: the room gateway accepts anonymous connections (room code required to join) |
| Code execution | Local isolated sandbox by default (`JUDGE0_URL` empty); all five toolchains present | Verified |
| Health checks | Point the platform at `/api/v1/health/ready` | Verified |

### 8.7 G4 test commands
```
# G4 mode: two replicas sharing Redis + mock SMTP for jobs/retries
#   env for both instances: SMTP_HOST=127.0.0.1 SMTP_PORT=2526 SMTP_SECURE=false
#   SMTP_FROM="DSA MONSTER <no-reply@dsamonster.test>" AUTH_RATE_LOGIN_MAX=8 JOB_RETRY_BASE_MS=200 CERT_EMAIL_MAX_ATTEMPTS=4
#   instance 1 PORT=4000, instance 2 PORT=4001
npm run e2e:g4            # 51 checks: shared limits across replicas, sessions, job retries/dead-letter/replay, observability
npm run e2e:journey       # 35 checks: register → verify → learn → arena → exam → certificate → verify → reset → admin
npm run e2e:fallback      # 8 checks: Redis outage degrades safely and reconnects (stops/starts the dsa-redis container)
npm run load:test         # latency/error budget + login burst absorbed by the limiter
npm run check:deploy      # env, migrations, CORS, headers, storage isolation, WebSocket, sandbox
```
Normal mode (no SMTP env) is required for `e2e:certificates` (it asserts `emailStatus=SKIPPED`), and `e2e:auth` needs `SMTP_PORT=2525`.
