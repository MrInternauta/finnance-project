# Finnance — Roadmap & Next Steps

Date: 2026-11-27 · Requirements: [`PRD.md`](PRD.md) · Architecture: [`../CLAUDE.md`](../CLAUDE.md)

## Current status snapshot

- Work delivered on `feat/roadmap-v1`: Batch A (`5ca27a5`, Phases 0–1), Batch B (`4d18c5a`,
  Phase 2 + rework), Batch C (Phases 3–4, uncommitted pending review).
- Local env conflict: ports **3000** and **5430** are used by the POS-Nest project
  (`POS/POS-Nest` node process + `postgres_dev` container). Stop it or remap ports before
  `docker-compose up`. A throwaway `finnance_test_pg` container on **5433** is used for e2e.
- DeepWiki not indexed for this repository yet.
- Frontend production build (`ng build`) fails on Google Fonts inlining in sandboxed envs
  (Node HTTPS requests blocked); verified via `--configuration development`.

## Phase 0 — Housekeeping (½ day)

- [ ] Commit rename changes; add `.DS_Store` to `.gitignore`. *(still pending)*
- [ ] Index repository on DeepWiki. *(still pending)*
- [x] Remove remaining POS leftovers (Swagger title → "Finnance API", `readme.md` →
      "NestJS - Backend", `validateUniqueCode`, `findOnebyCode`). — Batch A
- [x] Remove toy tests in `backend/test/fortesting` (sum/palindrome). — Batch A

## Phase 1 — Make it a real personal-finance app (P0, security/correctness)

Backend (`backend/src/movements`, `backend/src/users`): — Batch A (`5ca27a5`)

- [x] `MovementsController`: dropped `@Is_PublicD()` on `GET /movements` and `GET /movements/:id`;
      all endpoints `Role.CUSTOMER` + `Role.ADMIN`.
- [x] User injected from JWT via `@CurrentUser()` (`core/auth/decorators`); every
      query/mutation scoped by `userId`; `userId` removed from `CreateMovementDto`;
      other users' movements → 404.
- [x] Removed `validateUniqueName()` (and unique index via migration `1795814625128`).
- [x] `HttpException`s no longer swallowed into `InternalServerErrorException`.
- [x] `GET /users/:id` protected (self or ADMIN only).
- [x] Sign-up (`POST /users`) ignores `role`, always assigns `CLIENT` (FR-14); only ADMIN
      may change roles (FR-15).
- [~] `CLIENT_PRO` seed role kept and aliased to `CLIENT` in `RolesGuard`. **Deferred:**
      retire-vs-keep decision still pending user confirmation.
- [x] e2e tests: user A cannot read/modify user B's movements; client can CRUD own movements.

Frontend (`frontend/src/app/pages/dashboard`):

- [x] Stopped sending `userId` in movement payloads.
- [x] Re-enabled `RoleGuardGuard` in `tabs-routing.module.ts` with real role names
      (`ADMIN`, `CLIENT_PRO`, `CLIENT`).

## Phase 2 — Core UX (P1)

— Batch B (`4d18c5a`)

- [x] Filters: date range (`from`/`to`), income/expense, partial-name search (`ILike`,
      wildcard-escaped).
- [x] Summary endpoint `GET /movements/summary?from&to` → totals, balance, per-category.
- [x] Dashboard period selector + per-category doughnut chart + income/expense/balance cards.
- [x] Password recovery via **Resend**: `resend@4.8.0` + `RESEND_API_KEY`/`RESEND_FROM`/
      `FRONTEND_URL` in Joi config; `POST /auth/forgot` + `POST /auth/reset` (sha256-hashed,
      single-use, 30-min token; migration `1795815327280`); `forget-pass` wired, new
      `authentication/reset-password` page.
- [x] User categories (FR-18): nullable `category.userId`; `GET /categories` returns
      defaults + own (unpaginated); users CRUD own only; defaults admin-managed; inline
      category creation in movement detail; "Mis categorías" in profile tab.
- [x] MXN formatting: `es-MX` locale registered + `LOCALE_ID` (`currency` pipe renders MXN).

## Phase 3 — Growth features (P2)

— Batch C

- [x] Tab2 "Products" placeholder replaced with Reportes: monthly bar chart
      (`GET /movements/summary/monthly`), per-month totals, period selector.
- [x] Budgets per category (FR-11): `budget` table, `/budgets` CRUD scoped to user,
      spent/remaining vs expenses in period; "Presupuestos" section in Reportes tab.
      **Deferred:** savings goals (`METAS`/`AHORRO` goal tracking) — follow-up.
- [x] CSV export (FR-12): `GET /movements/export?from&to`, BOM + quoting +
      formula-injection escaping; download button in Reportes tab.
      **Deferred:** native file save/share on Capacitor — follow-up (currently browser download).

## Phase 4 — Quality & ops

— Batch C

- [x] CI: `.github/workflows/ci.yml` — backend (Node 18, `npm ci`, build, `npx jest`,
      migrations + e2e on `postgres:14` service) and frontend (Node 20.9, `npm ci`, `ng build`).
- [x] Prod hardening: `JWT_SECRET`/`API_KEY` already required in Joi (verified, no hardcoded
      fallbacks in `src/`); CORS allowlist via optional `CORS_ORIGINS`; `/auth` rate-limited
      to 5 req / 60 s per IP via `@nestjs/throttler@6.8.0`.
- [x] API base URL per target: `angular.json` production `fileReplacements`
      (`environment.ts` → `environment.prod.ts`) verified present.

## Phase 5 — Deploy to Vercel (backend + frontend) and GitHub Actions

Decisions (2026-11-27): backend runs as a Vercel serverless function (same pattern as POS-Nest),
production database is a **new Neon Postgres** for Finnance (Vercel Marketplace), avatars go to
**Vercel Blob**, the Ionic web build is a separate Vercel project, deploys run from GitHub Actions.

Backend (`backend/`):

- [x] `src/setup.ts` with `configureApp(app)` (prefix, ValidationPipe, serializer, Swagger, CORS) shared by
      `main.ts` and a new `src/serverless.ts` (cached Express handler, `import 'pg'`); `api/index.js` +
      `vercel.json` (rewrite all paths to the function, include `dist/**` and `swagger-ui-dist`) + `.vercelignore`.
- [x] Config: `DATABASE_URL` / `DATABASE_URL_UNPOOLED` / `POSTGRES_SSL` in config.ts, Joi, database.module.ts and
      data-source.ts (fall back to the `POSTGRES_*` values locally).
- [x] Images: store in Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, local disk otherwise.
- [x] Production seed: roles + categories only (`SEED_DEMO_DATA=false` skips the demo users with the shared
      password and the sample movements).

Infrastructure:

- [x] Vercel projects `finnance-api` and `finnance-web` in `mrinternautas-projects`.
- [x] Neon database attached to `finnance-api`; Blob store attached to `finnance-api`.
- [x] Env on `finnance-api`: random `JWT_SECRET` and `API_KEY`, `JWT_EXPIRES_IN`, `POSTGRES_SSL`, `FRONTEND_URL`,
      `CORS_ORIGINS` (web domain + `capacitor://localhost` + `http://localhost`), `SEED_DEMO_DATA=false`.
- [x] Migrations + seed against Neon; smoke test sign-up → login → movement → summary on the live URL.
      Live: API https://finnance-api-mrinternautas-projects.vercel.app,
      web https://finnance-web-mrinternautas-projects.vercel.app.

Frontend (`frontend/`):

- [x] `environment.prod.ts` → live API URL; `vercel.json` with SPA fallback to `index.html`, output `www/browser`.

GitHub Actions:

- [x] `deploy-api.yml`: on push to `main` after tests → migrations on Neon (unpooled URL) → `vercel pull/build/deploy --prebuilt --prod`.
- [x] `deploy-web.yml`: after green CI on `main` → `vercel build/deploy --prebuilt --prod`
      (runs on every green main build; `workflow_run` cannot filter by path).
- [x] Repo secrets: `VERCEL_TOKEN` (set), `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID_API`, `VERCEL_PROJECT_ID_WEB`, `DATABASE_URL_UNPOOLED`.

## Phase 6 — Full visual polish (UI)

- [ ] Design tokens: one palette (primary red `#dc2626`, income green, expense red, neutrals), typography scale,
      radius/shadow/spacing, applied through Ionic CSS variables + Tailwind config; dark mode checked.
- [ ] Auth screens (login, sign-up, forgot, reset): one consistent card layout, Spanish copy, inline validation.
- [ ] Dashboard: header with balance, summary cards, chart cards, movement list grouped by day with
      category icon/color and signed MXN amounts, FAB.
- [ ] Movement detail modal, Reports tab (charts, months, budgets), Profile (avatar, data, Mis categorías).
- [ ] Loading skeletons, empty states, error toasts; consistent Spanish copy everywhere (remove leftover English).
- [ ] Screenshots of each screen (light + dark, mobile width) as evidence; deploy via Actions.

## Remaining work

1. Phase 5 (deploy) is live on Vercel; Phase 6 (UI) next — lands on `main` through a PR and deploys via
   GitHub Actions.
2. Confirm `CLIENT_PRO` interpretation (PRD §7 #1): retire role or keep as `CLIENT` alias.
3. Deferred follow-ups: savings goals, native CSV save/share (Capacitor Filesystem/Share), DeepWiki indexing.
4. Resend: set `RESEND_API_KEY` / `RESEND_FROM` when a sending domain is ready (reset emails are skipped until then).
5. First admin in production: sign up, then promote that account to `ADMIN` (needs your email).
6. Rotate the Vercel token that was pasted in chat once deploys are green.
