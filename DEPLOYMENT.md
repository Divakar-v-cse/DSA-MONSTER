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

### Database setup (first deploy)

```bash
# from the repository root, with DATABASE_URL pointing at production
npm run prisma:generate
npm run db:push          # creates/updates all tables (no migration folder is used in this repo)
npm run db:seed          # seeds languages, lessons, arena problems and demo accounts — FIRST deploy only, it resets data
```

After the owner exists, never run `db:seed` again on production (`db:push` is safe, it does not delete data).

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
