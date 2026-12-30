# DSA MONSTER

**Become the Monster of Problem Solving.**

A full-stack EdTech gaming platform that teaches programming and Data Structures & Algorithms from absolute beginner to interview-ready — built as a premium cyberpunk RPG universe with a real code judge, bilingual lessons (English + ಕನ್ನಡ), an AI mentor, multiplayer battles and a full admin control room.

![DSA MONSTER landing page](qa/landing.png)

---

## What works

| Area | Details |
|---|---|
| **Curriculum** | 14 illustrated worlds · 42 lessons (full English + Kannada) · 42 problems / **231 verified test cases** · 14 bosses |
| **Learning tracks** | Choose one of 5 languages (C, C++, Java, Python, JavaScript) → 29 ordered topics in 4 modules, **58 language-specific challenges / 1,830 test cases** and **145 verified code examples**. Strict one-topic-at-a-time unlocking, five stages per topic, completion rewards and a progress dashboard. |
| **Learning experience** | Animated visual models for every lesson, code examples, EN/KN toggle, server-graded quizzes, real playground execution, progressive hints, mini AI mentor |
| **Coding Arena** | Monaco editor, C11 / C++17 / Java / Python 3 / JavaScript, Run (samples) and Submit (hidden tests), real runtime & memory, compile/runtime errors, hints, AI code explanation, submission history, local code autosave |
| **Judge** | Local policy-checked sandbox by default; optional self-hosted Judge0 via Docker Compose. **Every verdict comes from real execution** — nothing is simulated. |
| **Gamification** | XP & levels, 6 monster ranks, 7-day streaks, daily missions, weekly quests, 13 achievements, 19-node skill tree, 16-item cosmetic store, coins, leaderboards |
| **AI Mentor** | Chat, progressive hints, code reviews, mock interviews, weak-area insights and lesson drafting in English/Kannada. Works with any OpenAI-compatible API; falls back to a transparent rule-based mentor labelled “Local Mentor”. |
| **Multiplayer** | Private rooms with invite codes, solo races, team battles with combined scores, live scoreboard, Socket.IO updates + polling fallback, shared problem editor |
| **Social** | Global, weekly, friends and college leaderboards; follow/unfollow/search students |
| **Admin** | Analytics dashboard, student management, world/lesson metadata & bilingual hooks, full problem + test-case CRUD, boss config, XP rules, AI prompt/model settings, AI lesson-draft generator |
| **Mobile** | Expo React Native app in `apps/mobile` (login/register, dashboard, missions, worlds, leaderboard) sharing the same REST API |
| **Design** | Original 3D mascot “Byte” and final boss “The Null”, 14 hand-built SVG environments, glassmorphism, neon glows, code-rain canvas, responsive down to 360px, reduced-motion support |

---

## Quick start

**Prerequisites:** Node.js ≥ 20.9, Docker Desktop (for PostgreSQL + Redis), Python 3, JDK (`javac`/`java`). C/C++ compilation requires `gcc`/`g++` on PATH or the portable toolchain noted below.

```bash
# 1. Install workspace dependencies
npm install

# 2. Start PostgreSQL + Redis
docker compose up -d db cache

# 3. Configure the API
#    apps/api/.env is included for this build; copy from .env.example for a fresh setup.
#    If localhost resolves to IPv6 and Prisma cannot connect, use 127.0.0.1 in DATABASE_URL / REDIS_URL.

# 4. Create schema and seed the universe
npm run db:push
npm run db:seed

# 5. Run API (4000) + Web (3000) in development
npm run dev
```

Open **http://localhost:3000**.

Production-style run:

```bash
npm run build
npm run start
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Student (Arjun Rao, Level 8, 13 solved, 7-day streak) | `student@dsamonster.in` | `Student@123` |
| Admin (Monster HQ) | `admin@dsamonster.in` | `Admin@123` |

Seeded students (Ananya, Rohan, Kavya, …) share the password `Student@123` and power the leaderboards.

> `npm run db:seed` resets application tables before inserting fresh content. Do not run it against data you want to keep.

---

## Project structure

```
dsa-monster/
├─ apps/
│  ├─ web/                 Next.js 15 · React 19 · TypeScript · Tailwind · Framer Motion · Monaco
│  │  ├─ src/app/          /, /login, /register, /dashboard, /worlds, /worlds/[slug],
│  │  │                    /learn/[slug], /arena, /arena/[slug], /mentor, /leaderboard,
│  │  │                    /multiplayer, /multiplayer/[code], /profile, /admin,
│  │  │                    /tracks, /tracks/[lang], /tracks/[lang]/topics/[slug]
│  │  ├─ src/components/   AppShell, WorldArt, WorldMap, LessonVisual, Logo, Avatar, Toast, …
│  │  ├─ public/brand/     byte-hero.webp, byte-avatar.webp, the-null.webp
│  │  └─ public/fonts/     self-hosted Space Grotesk, Manrope, JetBrains Mono, Noto Sans Kannada
│  ├─ api/                 NestJS 11 · Prisma 6 · PostgreSQL · Redis · Socket.IO
│  │  ├─ prisma/           schema.prisma, seed.ts, data/ (worlds, 42 lessons, 42 problems, bosses, reference solutions,
│  │  │                    track curriculum, code lessons, exercises, problems, starters, tests)
│  │  └─ src/              auth, users, learning, problems, judge, gamification, mentor, tracks, social, admin
│  └─ mobile/              Expo SDK 54 · Expo Router · AsyncStorage
├─ scripts/
│  ├─ verify-content.ts    Executes every reference solution against every test case
│  ├─ verify-tracks.ts     Runs all track reference solutions against example + hidden tests
│  ├─ verify-code.ts       Compiles and runs all 145 track code examples in all 5 languages
│  ├─ e2e-tracks.ts        API end-to-end test: locks, stage gating, judge, rewards, unlocking
│  ├─ qa-tracks.mjs        Browser journey test with screenshots (select → complete → reward → next)
│  └─ shot.mjs             Playwright-core QA screenshot pass
├─ docker-compose.yml      PostgreSQL, Redis, optional Judge0 profile
├─ .env.example
└─ README.md
```

### Backend API (`/api/v1`)

| Module | Key endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` — JWT in httpOnly cookie, Bearer supported for mobile |
| Learning | `GET /learning/worlds`, `GET /learning/worlds/:slug`, `GET /learning/lessons/:slug`, `POST /learning/lessons/:slug/complete` |
| Learning tracks | `GET /tracks/languages`, `POST /tracks/select`, `GET /tracks/progress`, `GET /tracks/:lang/roadmap`, `GET /tracks/:lang/topics/:slug`, `POST /tracks/:lang/topics/:slug/progress`, `POST /tracks/:lang/topics/:slug/run`, `POST /tracks/:lang/topics/:slug/submit`, `POST /tracks/:lang/topics/:slug/complete` |
| Problems | `GET /problems`, `GET /problems/:slug` |
| Judge | `POST /judge/run`, `POST /judge/submit`, `POST /judge/playground`, `GET /judge/runtime`, `GET /judge/submissions` |
| Gamification | `GET /gamification/dashboard`, `POST /gamification/missions/:id/claim`, `POST /gamification/quests/:id/claim`, `GET /gamification/leaderboard`, `GET /gamification/public-stats` |
| Mentor | `POST /mentor/chat`, `GET /mentor/insights`, `GET/DELETE /mentor/history`, `POST /mentor/lesson-draft` (admin) |
| Users | `PATCH /users/me`, `GET /users/store`, `POST /users/store/buy`, `POST /users/store/equip`, `GET /users/skills`, `POST /users/skills/unlock` |
| Social | `GET /social/friends|suggestions|search`, `POST/DELETE /social/follow`, room endpoints `/rooms/*` |
| Admin | `/admin/overview`, `/admin/students`, `/admin/worlds`, `/admin/lessons`, `/admin/problems`, `/admin/bosses`, `/admin/settings` |

Security: bcrypt password hashing, signed JWTs, global `JwtAuthGuard` + `RolesGuard`, class-validator DTO whitelisting, quiz answers never sent to the browser before submission, hidden test inputs/outputs never sent to the browser, ownership checks on inventory/skills/rooms/submissions, admin-only routes.

---

## Step-by-step learning tracks

A second, strictly sequential learning system sits beside the original DSA worlds.

**Student journey:** select one language → open Topic 1 → Concept → Visual → How to write code → Guided practice → Coding challenge (2 problems) → pass real tests → complete topic → rewards + next topic unlocks → repeat through all 29 topics.

| Piece | Where |
|---|---|
| Language cards, roadmap, topic workspace | `/tracks`, `/tracks/[lang]`, `/tracks/[lang]/topics/[slug]` |
| Student progress dashboard card | `/dashboard` (“Your learning track” card) |
| Curriculum sources | `apps/api/prisma/data/track-curriculum-core.ts` (topics 1–17), `track-curriculum-dsa.ts` (topics 18–29), `track-code-1…6.ts`, `track-exercises-1/2.ts`, `track-problems-1…4.ts`, `track-starters.ts`, `tracks-seed.ts` |
| Backend | `apps/api/src/tracks/*` (registered in `AppModule`), reuses `JudgeService.evaluateCode` and `GamificationService.awardXp` |
| Frontend pieces | `apps/web/src/components/tracks/*` — `StepVisual`, `AssessmentEditor`, `ConceptStage`, `CodeStage`, `PracticeStage`, `ChallengeStage`, `RewardOverlay`, `TrackHomeCard` |

**Per-language curriculum (identical structure, language-specific content):**

- 4 modules — Programming Fundamentals · Core Programming · Advanced Programming · DSA Foundations.
- 29 topics in a fixed order, from Introduction & Setup to Dynamic Programming. Each topic stores: bilingual concept (what / why / real life / how it works / rules / common mistakes), step-driven animated visual, a code lesson written separately for each of the five languages (syntax, runnable example, line-by-line EN+KN notes, execution steps, try-it task, expected output), 2 guided exercises with progressive hints and per-language model answers, and 2 coding challenges with statement, examples, constraints, 3 hints, starter scaffold and hidden tests.
- Topic → challenge mapping is the same across languages, while statements, starters and reference material are rendered per language. Total seeded: **5 languages · 20 modules · 145 topics · 290 problems · 1,830 test cases**.

**Database models added** (`prisma/schema.prisma`): `Language`, `TrackModule`, `TrackTopic` (content JSON), `TrackProblem`, `TrackTestCase`, `TrackProgress` (stage flags + exercise attempts), `TopicCompletion` (badge, XP, evolution points), `TrackSubmission`; `User.selectedLanguage` and `User.evolutionPoints`.

**Server-enforced rules** (`TracksService`):

- Roadmap status is derived on the server: `COMPLETED` when a `TopicCompletion` row exists, `CURRENT` for the first unfinished topic in order, `LOCKED` for everything after it.
- `GET /tracks/:lang/topics/:slug`, stage progress, run, submit and complete all call `resolveTopic`, which returns **403** `{ code: 'TOPIC_LOCKED', message: 'Complete the previous topic to unlock this level.' }` whenever any earlier topic lacks a completion row. Direct URLs and API calls cannot bypass the lock.
- Stage flags (`conceptDone`, `visualDone`, `codeDone`, `practiceDone`) are persisted per user/topic. `practice` requires a written attempt for both exercises. Stage completion is recorded but never completes the topic on its own.
- `run` executes only the sample tests; `submit` executes **all** tests through the real sandbox judge, stores a `TrackSubmission`, and returns sample diffs plus pass/fail only for hidden tests (hidden inputs/outputs never reach the browser).
- `complete` requires all four stage flags **and** at least one accepted submission for every published challenge. Otherwise it returns **409** with the missing stages/problems. On success it creates `TopicCompletion`, marks progress `COMPLETED`, awards topic XP through the gamification service and adds evolution points in a transaction; repeated calls are idempotent and never double-award. The response powers the reward screen: XP, evolution points, badge key, percent, level/rank and the next unlocked topic.
- Challenge submissions must use the track's language (`400` otherwise) and carry integrity counters. Language switching is allowed at any time; each track keeps its own progress.

**How the code is run:** track challenges use the same `JudgeService.evaluateCode()` as the Arena (local policy-checked sandbox, or Judge0 when configured) with a 3–4 s limit and 256 MB.

**Focused assessment editor** (`AssessmentEditor`): Monaco-based; blocks `paste`, `cut`, `copy`, drag-and-drop, context menu and `Ctrl/Cmd+V` / `Shift+Insert` **only while the event target is inside the challenge editor**, using document-level capture listeners. A content-change guard undoes any single edit that inserts more than 60 characters or 3 lines while replacing almost nothing (bulk-insertion detection), shows a notice, and records `pastesBlocked` / `bulkInsertions` / `focusLost` with the submission (flagged in the UI when non-zero). Normal typing, selection, autocomplete and auto-indentation keep working. Copying explanations, examples and lesson code outside the challenge editor is untouched.

**Honest limits of that guard:** browser-level paste blocking cannot stop a determined student from copying code from another window and retyping it; the guard also does not run in a separate browser sandbox. Server-side test validation, hidden tests and the recorded integrity counters are the substantive protections.

**Curriculum scope note:** the brief's Python example listed 40 topics. This build ships **29 topics per language** (145 total), the same four-module structure with closely related items merged into single, deeper topics — e.g. “Introduction & Setup”, “Variables & Data Types”, “Collections & Maps”, “Errors & File Handling”, “Objects, Classes & Inheritance”, “Complexity (Time & Space)”, “Stacks & Queues”, “Trees & BSTs”. Each topic has **2 challenges** (Easy then Medium; optional 3rd–5th “challenge” problems are not included). English/Kannada coverage: concept, visual steps, code notes, exercise prompts/hints/explanations, reward screen and UI are bilingual; problem statements and hints are English with a short Kannada statement summary. The admin UI does not yet edit track content (it is seeded from the typed data files above).

---

## Code execution

### Default: local sandbox (development)

`JUDGE0_URL` is empty in this build, so the API uses `LocalSandboxProvider`:

- fresh temp directory per submission, stripped environment (no API keys), no shell
- static policy checks block filesystem/network/process APIs in Python, JS, C/C++ and Java
- hard wall-clock timeouts, output caps, process-tree kill
- Python runs with `-I -X utf8`, Node with `--max-old-space-size`, Java with `-Xmx`, C/C++ compiled with `-O2`
- C/C++ toolchain: the bundled portable **w64devkit** at `tools/w64devkit/bin` is auto-detected (GCC 16.2.0). If you move the project, install `gcc`/`g++` on PATH or set `DSA_W64DEVKIT_BIN`.

This is **not** a kernel-level sandbox — it is suitable for local development and demos. The UI and README label it honestly.

### Production: Judge0

```bash
docker compose --profile judge0 up -d
# then set in apps/api/.env:
JUDGE0_URL="http://localhost:2358"
```

The API switches to `Judge0Provider` whenever `JUDGE0_URL` is set. On this Windows Docker Desktop host the cluster started and `/about` responded, but submissions returned `Internal Error (13)` from the workers, so the build ships with the local sandbox active. On Linux with privileged containers / cgroup v2, Judge0 should be verified with one test submission before switching.

---

## AI mentor configuration

Works out of the box with no key: Byte uses a deterministic rule-based engine (curated DSA knowledge base, progressive hints, static complexity analysis, mock-interview bank) and every reply is labelled **Local Mentor (rule-based)**.

For open-ended AI coaching, set any OpenAI-compatible provider in `apps/api/.env`:

```env
AI_API_KEY="sk-..."
AI_BASE_URL="https://api.openai.com/v1"
AI_MODEL="gpt-4o-mini"
```

The admin **XP, AI & Platform** tab also exposes the system prompt, temperature and an AI lesson-draft generator. The AI is never asked to grade submissions or invent test results.

---

## Mobile app (Expo)

```bash
cd apps/mobile
EXPO_PUBLIC_API_URL="http://<your-computer-LAN-IP>:4000/api/v1" npx expo start
```

- Android emulator default: `http://10.0.2.2:4000/api/v1`
- Screens: login/register, dashboard (XP, stats, continue lesson, daily missions with claim), worlds, leaderboard; token persisted in AsyncStorage; logout clears it.
- Typecheck passes (`npm run typecheck -w apps/mobile`).

---

## Verification performed

- `scripts/verify-content.ts` — **231 / 231 reference test cases pass** through real Python execution; all 14 worlds have 3 lessons and 3 challenges, all 42 lessons have valid quiz keys and EN/KN content, all 14 bosses map to a boss problem.
- `scripts/verify-tracks.ts` — **366 / 366** track reference-solution checks pass (examples + hidden tests) and structural checks confirm 29 topics × 5 languages, 2 challenges per topic, bilingual concepts and starters for every language.
- `scripts/verify-code.ts` — **145 / 145** Stage-3 code examples compile and run in the real sandbox (Python, C, C++, Java, JavaScript) with exact expected output (~80 s for the full matrix).
- `scripts/e2e-tracks.ts` — **57 / 57** API end-to-end checks against the running server: new student has only topic 1 open; locked topics are rejected with 403 + the exact message for open, stage progress, run and complete; stages are required; failing code is not accepted; hidden tests stay hidden; completion awards XP/EV points and unlocks the next topic; repeat completion is idempotent; language mismatch is rejected; C++ and JavaScript tracks execute through the judge.
- `scripts/qa-tracks.mjs` — **22 / 22** browser checks (Edge headless) driving the real UI: language cards → roadmap locks → concept EN/KN → animated visual → run the code example → guided practice → paste attempt blocked → typed solutions submitted to the judge → reward screen → next topic unlocked → roadmap shows 3 completed / 10% → mobile layout has no horizontal overflow. Screenshots: `qa/tracks-languages.png`, `tracks-roadmap.png`, `track-concept.png`, `track-concept-kn.png`, `track-visual.png`, `track-code-run.png`, `track-practice-revealed.png`, `track-challenge-accepted.png`, `track-challenge-paste-blocked.png`, `track-reward.png`, `tracks-roadmap-after.png`, `dashboard-tracks-after.png`, `mobile-tracks.png`, `mobile-track-topic.png`.
- Regression after adding tracks: legacy `verify-content.ts` still passes 231/231, and `qa/legacy-smoke.mjs` (10/10) confirms worlds, gamification dashboard, arena problems, playground execution, leaderboard, admin role guard and track progress on the running API.
- `npm run build -w apps/api` and `npm run build -w apps/web` both pass; all 14 routes compile.
- API smoke tests: health (`db up`, `cache redis`), login, dashboard, worlds (boss flags fixed), lesson fetch (no answer leak), wrong quiz rejected, correct quiz awards XP, mentor hint/chat in Kannada, playground returns real stdout (`print(6*7)` → `42`).
- Real judge runs through the API: **Python, C++, Java, JavaScript** all accepted on `sum-of-evens`; full Submit accepted 5/5. (C was not exercised by the smoke script.)
- Multiplayer end-to-end: create room → second user joins → host starts → Arjun submits accepted → room auto-finishes with `winnerIds=[arjun]`, scores `arjun:100 rohan:0`.
- Admin API: overview KPIs (16 students, 42 problems, 69 submissions, 80% acceptance), problem/world lists.
- Browser QA (Edge headless via `playwright-core`): landing, login, dashboard, worlds, world detail, lesson, arena, problem workspace (Monaco), mentor, leaderboard, multiplayer lobby + room, profile, admin, mobile landing + mobile dashboard. Screenshots are in `qa/`. The only console errors are expected `401`s from `/auth/me` on public pages before login.

Useful checks:

```bash
npx tsx scripts/verify-content.ts     # content + reference solutions
npx tsx scripts/verify-tracks.ts      # track reference solutions vs every test
npx tsx scripts/verify-code.ts        # compile + run all 145 code examples (5 languages)
npx tsx scripts/e2e-tracks.ts         # API end-to-end: locks, stages, judge, rewards (API running)
node scripts/qa-tracks.mjs            # browser journey + screenshots (API + web running, seeded)
npm run build                         # API + web
npm run typecheck                     # API + web
npm run typecheck -w apps/mobile      # mobile
node scripts/shot.mjs                 # regenerate QA screenshots (servers must be running)
```

---

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | `apps/api/.env` | PostgreSQL connection string |
| `REDIS_URL` | `apps/api/.env` | Redis connection (falls back to in-memory cache if unavailable) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | `apps/api/.env` | Session signing |
| `PORT`, `WEB_ORIGIN` | `apps/api/.env` | API port and CORS origin |
| `JUDGE0_URL`, `JUDGE0_API_KEY` | `apps/api/.env` | Optional isolated judge |
| `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` | `apps/api/.env` | Optional OpenAI-compatible mentor |
| `API_INTERNAL_URL` | `apps/web/.env.local` | Next.js rewrite target for `/api/v1/*` |
| `NEXT_PUBLIC_SOCKET_URL` | `apps/web/.env.local` | Socket.IO endpoint for multiplayer rooms |
| `EXPO_PUBLIC_API_URL` | `apps/mobile` env | API base URL for the mobile app |

---

## Current limitations

- **Payments are not integrated.** Pricing is shown for the planned tiers, and the UI clearly states that Season 01 early access waives fees and collects no payment.
- **AI provider key is not configured** in this build, so open-ended chat is served by the local mentor engine; code review/complexity estimates are static heuristics, not execution results.
- **Judge0 cluster needs worker troubleshooting** on this Windows host (see above). The default local sandbox executes all five languages for real but is dev-grade isolation.
- **Auth extras**: email verification, password reset and OAuth are not implemented.
- **Admin lesson editor** edits metadata, bilingual hooks, XP/minutes/publication and world data; full section-by-section body editing is intentionally left to the seeded content files / AI draft workflow.
- **Mobile app** covers authentication, dashboard, missions, worlds and leaderboard; the Monaco coding workspace, lessons and multiplayer remain web-first. The new learning tracks are web-first as well.
- **Learning tracks scope**: 29 topics per language (the brief's Python example had 40; related items were merged into deeper topics), 2 challenges per topic (Easy, then Medium), and progress lives per language. Problem statements are English with a short Kannada summary; concept, visuals, code notes, exercises and UI are fully EN/KN.
- **Track content editing**: tracks are seeded from typed data files; the admin dashboard does not yet provide CRUD screens for track topics, code lessons, exercises or track challenges.
- **Assessment guard**: paste/copy/drop blocking and bulk-insertion detection are enforced in the challenge editor only and recorded with each submission; browsers cannot prevent a student from copying code from another window and retyping it, so the real protection is server-side test validation with hidden tests.

---

Built with Next.js, NestJS, PostgreSQL, Prisma, Redis, Socket.IO, Monaco, Expo and a lot of neon.
