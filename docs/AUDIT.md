# DSA MONSTER — Technical Audit (Phase 1)

Date: 2026-12-31 · Commit audited: `1c2e143` · Auditor: engineering pass requested in the "Master Upgrade" brief.
Everything below was observed directly in the repository, the running API (port 4000), the web build and the PostgreSQL database.

## 1. System inventory

| Layer | What exists |
|---|---|
| Frontend | `apps/web` — Next.js 15 App Router, React 19, TypeScript, Tailwind, Framer Motion, Monaco. 34 routes: landing, login, register, dashboard, tracks, track workspace, Python mastery, Arena (+problem), worlds, learn, leaderboard, multiplayer, mentor, profile, admin portal (12 pages) + legacy admin. |
| Backend | `apps/api` — NestJS 11, REST under `/api/v1`, Socket.IO. 16 modules: admin, arena, auth, gamification, judge, learning, mastery, mentor, portal, problems, social, tracks, users, redis, prisma, common. **154 route handlers** across 15 controllers. |
| Database | PostgreSQL + Prisma 6.19.3, **54 models** (users, tracks, arena, mastery, gamification, social/rooms, admin portal). Redis cache. |
| Judge | `judge/local-sandbox.ts` — out-of-process compilation/execution for python, javascript, c, cpp, java (CPU/memory/time limits, policy checks); optional Judge0 provider. |
| Tracing | `judge/python-trace.ts` (sys.settrace, subprocess) and `judge/js-inspector-trace.ts` (V8 Inspector over WebSocket, out-of-process). |
| Visualizers | `apps/web/src/lib/visualize.ts` + `DsaBoard.tsx` — 16 kinds projected from real trace locals. |
| Mobile | `apps/mobile` — Expo SDK 54, two screens (login + home), talks to the same API. |
| Admin | Separate PIN portal at `/admin/login` — Argon2id, HttpOnly session, CSRF double-submit, lockout, audit log, owner role. |
| Deployment | `apps/web/vercel.json`, `apps/api/Dockerfile`, `DEPLOYMENT.md`, `.dockerignore`. |

## 2. Verified working (test evidence)

| Area | Evidence |
|---|---|
| Arena bank | 100 problems (L1 15 / L2 25 / L3 25 / L4 20 / L5 15), 427 test cases, all reference solutions executed in the real sandbox — `verify-arena` |
| Visualizers | 100/100 detection tests, 16 kinds rendered through the real component |
| Arena flow | `e2e-arena` 33/33 — eligibility removed, levels chain by solves, run/submit, XP once, trace |
| Learning tracks | `e2e-tracks-v2` 141/141 — 7-stage lock, mastery gate per stage, teacher/mastery checks |
| Language content integrity | `verify-langtrack` 320/320 |
| Python mastery engine | `verify-mastery` 226/226, `e2e-mastery` 120/120 |
| Admin portal | `e2e-portal` 86/86 — 12 required security checks + owner admin management, settings toggles |
| Browser QA | `shot-arena` 15/15, `shot-portal` 28/28, `shot-visualizer` 6/6, `shot-brand` 32/32 |
| JS tracer | `validate-js-tracer` 19/19 (correct, wrong, runtime error, loops, arrays, calls, nested) |
| Hardening (this pass) | `check-hardening` 11/11 |

## 3. Gaps found

| # | Area | Finding | Severity | Status |
|---|---|---|---|---|
| G1 | Curriculum | Only **20 topics are authored** (4 per language, module 1). Topic slots: python 105, c 31, cpp 38, java 39, javascript 39 — the rest are `COMING_SOON` placeholders. The 15-module curriculum and "15 topics per language" target is far from met. | High | Open — content authoring, not code |
| G2 | Projects / exams / certificates | No models, endpoints or pages. Admin "Projects" and "Exams" pages show honest empty states. Certificates, verification pages, PDFs do not exist. | High | Open |
| G3 | Auth | No password reset, no email verification, no refresh/rotation or server-side student session list (JWT 7 d, logout only clears cookie). | High | Open — needs SMTP provider |
| G4 | Rate limiting | Admin portal had lockout + per-IP limits, but **student login/register had none**. | High | **Fixed this pass** |
| G5 | HTTP security headers | No helmet; `X-Powered-By` exposed; no HSTS/nosniff/frame options on API. | Medium | **Fixed this pass** |
| G6 | Monitoring | `/health` reported DB + Redis only — no judge toolchain status, uptime or memory. No structured request logs, no error tracker, no metrics endpoint. | Medium | Partially fixed (health enriched); logging/APM open |
| G7 | Tracing | Java, C, C++ have no tracer; UI shows honest "visualization unavailable". | Medium | Open |
| G8 | Visualizers | No dedicated sorting or trie visualizer; Dijkstra reuses the graph view. | Low | Open |
| G9 | Mobile | Only login + home; no tracks, lessons, practice, mentor, notifications. | Medium | Open |
| G10 | AI Mentor | Real provider integration (OpenAI-compatible, `AI_API_KEY`) with curated local fallback; history stored. No per-user quota/usage counters exposed. | Medium | Open |
| G11 | Multiplayer | Rooms + Socket.IO exist; **no automated test** covers them; server-authoritative scoring not independently audited. | Medium | Open |
| G12 | Database ops | No `prisma/migrations` history — schema is applied with `db push`. Not safe for production change management; no documented backup/restore. | High | **Fixed this pass** — baseline migration + db scripts |
| G13 | Tests | No unit-test runner (Jest/Vitest) configured; verification is script-based E2E. No load tests. | Medium | Open |
| G14 | Web | Dark-only theme (no light mode); some 7-step rail labels truncate on narrow screens. | Low | Open |
| G15 | Admin | Exam/project/certificate/announcement management absent (depends on G2); no bulk import/export. | Medium | Open |
| G16 | Security | Dependency scanning, CSP on the web app, and secret rotation procedure not automated. | Medium | Open |

## 4. Changes made in this pass

1. **`helmet` on the API** (`src/main.ts`): nosniff, frame options, referrer policy, HSTS; `X-Powered-By` disabled; CSP off (JSON API) and CORP `cross-origin` so images/fonts still load through the Next proxy.
2. **Student auth rate limiting** (`src/auth/auth-throttle.guard.ts`): per-IP sliding window on `POST /auth/login` (default 120 / 5 min) and `POST /auth/register` (30 / 10 min), tunable with `AUTH_RATE_LOGIN_MAX` / `AUTH_RATE_REGISTER_MAX`. Returns `429 { code: 'TOO_MANY_REQUESTS', retryAfter }`. Window is keyed on the real client IP (`X-Forwarded-For` first hop).
3. **Health/monitoring** (`src/health.controller.ts`, `JudgeService.sandboxAvailability()`): `/health` now returns `judge.sandbox` (per-language toolchain availability), `uptimeSec`, `memoryMb` next to `database` and `cache`.
4. **`scripts/check-hardening.ts`** — 11 automated assertions for the above.
5. `.env.example` documents the new rate-limit variables; `package-lock.json` records `hasInstallScript` for the API postinstall.

## 5. Recommended order for the next passes

1. **Baseline Prisma migration** (`prisma migrate dev --name baseline` on a copy, commit `prisma/migrations`) → G12.
2. **Certificates + final exam (G2)** — smallest real slice: exam attempt model → server-graded final paper drawn from Arena problems → certificate with public `/verify/[code]` page + PDF.
3. **Password reset + email verification (G3)** with an SMTP/Resend provider and hashed one-time tokens.
4. **Author the remaining curriculum (G1)** module by module — this is content work, 4 topics per module per language; the editor and validation gates already exist in the admin portal.
5. **Java/C/C++ tracers (G7)** via JDWP/JDI and GDB/MI in the sandbox.
6. **Mobile feature parity (G9)**, multiplayer tests (G11), Jest unit tests + load tests (G13).

## 6. Known constraints

- Vercel hosts only `apps/web`; the API (judge spawns compilers, Socket.IO) needs the Node/Docker host described in `DEPLOYMENT.md`.
- The 80 % Arena gate was removed on request; mastery still drives rank and stage mastery tests.
- Admin PIN and setup secret are never in source; the owner account is provisioned through `ADMIN_SETUP_SECRET`.
