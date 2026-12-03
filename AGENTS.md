<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Wager Tracker — agent guide

A private pick'em league for ~10 friends: members pick college football + NFL games each week, and a live leaderboard tracks the season. Production is <https://wager-tracker.vercel.app>.

Stack: Next.js 16 (App Router, Turbopack) · React 19 · TypeScript strict · Tailwind v4 (no config file; `@import "tailwindcss"` in `src/app/globals.css`) · Supabase (Postgres, Auth, Realtime, pg_cron, Vault) · Vercel. Path alias `@/*` → `./src/*`.

## ⚠️ There is no local database

`.env.local` points at the **live** Supabase project the league uses (`ehjowxwewpyqcevfaqse`). `npm run dev`, every `/api/admin/*` call, `make schedules`, `make db-push`, and the Supabase MCP all read and write real data mid-season.

- Read before you write. Prefer `select` to check state; ask before any `insert`/`update`/`delete`, migration, or script that writes.
- Never run `scripts/gather-2026-schedules.ts` (or `make schedules`) without reading its header and getting a yes.
- `.env.local` is gitignored and can't be recovered from the repo. Never print its values, commit it, or give `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY` or `CRON_SECRET` a `NEXT_PUBLIC_` prefix.

## Commands

`make help` lists everything. The full walkthrough is `docs/local-startup.md`.

```sh
make dev                  # checks .env.local, then next dev on :3000 (PORT=3005 to change)
make kill                 # free the port from a stale dev server (Next quietly moves to 3001 otherwise)
make login EMAIL=<addr>   # dev-only passwordless sign-in via /api/dev/magic-link (403s in production)
make check                # next typegen && tsc --noEmit, then eslint: run this before every commit
make build                # next build (it no longer runs lint in Next 16)
make db-status            # local migrations compared with the live DB
make db-push              # apply pending migrations to the LIVE DB
make db-types             # regenerate src/types/database.ts from the live schema
make sync WEEK=<id>       # pull final scores for a week through the running dev server
```

**There is no test suite**: no runner, no test files, no `test` script. To verify a change, run `make check`, `make build`, and exercise the app (Playwright MCP works against `make dev`). Don't say tests passed, and don't add a test runner unless asked.

## Architecture

### Routing and authorization

`src/app` has three route groups: `(auth)`, `(member)` and `(admin)`. Route groups add no URL segment, so admin pages are `/weeks`, `/results`, `/members`, `/pick-grid` and `/line-flags`. There is no `/admin` prefix.

- `src/middleware.ts` only sends signed-out users to `/login` (and signed-in users away from it). It does **no** role checks. `/api/` must stay on its unauthenticated allowlist, or cron calls and pre-auth routes get stuck in a redirect loop.
- Admin is enforced in three places: the `(admin)/layout.tsx` guard, each admin `page.tsx`, and **every `/api/admin/*` handler on its own**. A new admin route must check `user.app_metadata?.role === "ADMIN"` itself, or use `isAdminOrCron()` from `src/lib/cron-auth.ts` if pg_cron also calls it.
- The role is read from `auth.users` app_metadata, not `profiles.role`. Changing a role means writing both (`auth.admin.updateUserById(id, { app_metadata: { role } })` plus the `profiles` row).
- Next 16 deprecates `middleware.ts` in favour of `proxy.ts`. That migration is pending, so don't do it as a side effect of other work.

### Supabase clients: choose on purpose

| File | Key | Use for |
|---|---|---|
| `src/lib/supabase/server.ts` | publishable, cookie-bound | **Authentication only**: `auth.getUser()` in server components and route handlers |
| `src/lib/supabase/admin.ts` | service role | Server-side data reads and writes (`createAdminClient()`) |
| `src/lib/supabase/client.ts` | publishable, browser | Client components: Realtime subscriptions and auth actions |

The usual pattern is to authenticate with the cookie client, then do the data work with the admin client. **That bypasses RLS**, so authorization lives in the route code (role check, kickoff lock, `in_pool`, week status). Treat RLS as a backstop. When you add a route, copy the checks from its nearest neighbour.

Route handlers that set auth cookies must write them to the `NextResponse` (see `src/app/(auth)/auth/callback/route.ts`). `cookies().set()` from `next/headers` doesn't reliably reach the browser from a handler.

The publishable key env var is `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, not `..._ANON_KEY`.

### Pages

An interactive page is a pair. `page.tsx` is an async server component that authenticates, fetches with the admin client, and passes plain props to a sibling `XClient.tsx` (`"use client"`). Clients mutate through `fetch("/api/...")`, and the handler checks everything again. In Next 16, `params` and `searchParams` are Promises and must be awaited.

### Auth model

Email + password, and **the app sends no email**. Invites and password resets are one-time links that an admin mints on `/members` (`auth.admin.generateLink`) and passes to the member directly. Sign-ups are off, so don't add email-sending or self-sign-up flows.

## Domain model

`seasons → weeks → games → picks`, plus `weekly_scores`, `profiles`, `pick_audit_log`, `game_lines` / `closing_lines` (odds), `pick_line_flags`, and the standalone `teams` / `historical_picks` (2024 free-form bets, deliberately kept out of `picks`).

- **Exactly one active season** (`seasons.is_active`, partial unique index). Scope week lookups with `getActiveSeasonId()` (`src/lib/seasons.ts`).
- **Week status is `UPCOMING → OPEN → CLOSED`, with at most one OPEN week.** CLOSED only ever means finished. The picks page serves the OPEN week.
- **Pool week N = CFB week N + NFL week N−1.** Week ids are not week numbers: in the 2026 season (id 3), pool week 1 is week id 21.
- `weeks.required_picks` is the total. `required_cfb_picks` / `required_nfl_picks` are nullable, and when both are set they must add up to it (a CHECK enforces this). NULL means the split isn't specified, so handle that case.
- `games.in_pool` marks the pickable games. Upstream has no LIVE status: a game stays `SCHEDULED` until `FINAL`, so "in play" is read off the clock (`LIVE_WINDOW_MS` in `src/lib/live.ts`). Kickoffs can be placeholders (midnight ET = TBD) until the sync refreshes them.
- `games.external_id` holds cfbd ids bare and ESPN ids prefixed `espn-`. The results sync uses that prefix to route a game back to its provider, so never normalize it. Upserts key on `(sport, external_id)` and **never overwrite `manual_resolved = true` games**.

### Picks and wagers

- A pick is `bet_type` (`ML | SPREAD | TOTAL`) + `selection` (`HOME | AWAY | OVER | UNDER`) + `line` + optional `odds`. **The line is stored from the selected side's perspective**, and an ML is a spread of 0. On a pick the American price field is `odds`; the `*_price` columns belong to book data in `game_lines`.
- `src/lib/wagers.ts` holds the shared vocabulary for validating, formatting and labelling wagers. Use it rather than inlining `picked_team === "HOME" ? ...` or matchup strings.
- **Submitting is final.** `/api/picks` refuses a second submit (409 `pick_already_submitted`) and anything after kickoff (409 `pick_locked`). After a pick lands, members can only raise its lock (`/api/picks/lock`). Corrections are commissioner overrides (`/api/admin/picks/override`), logged to `pick_audit_log`.
- Locks: one LOTW per member per week and one LOTY per member per season. A LOTY replaces that week's LOTW (`is_lotw` stays true alongside `is_loty`). Both pick paths share the rules in `src/lib/locks.ts` and `lockUpgradeError`.
- Picks are blind until kickoff. Never expose another member's pick on a game that hasn't started.

### Scoring lives in Postgres

`grade_pick()` → `resolve_game()` → `weekly_scores` → `close_week()` are SQL functions in `supabase/migrations/`. Weights apply **to the record as well as to points**: a regular pick is ±1 and 1 game, a LOTW ±2 and 2 games, a LOTY ±7 and 7 games, and a push is 0 and 1 row. At close there is −1 for each unfilled slot (also counted as a loss) and −1 for having no LOTW. The README's table is the reference. **Changing scoring means a migration, not TypeScript.**

### Automation (pg_cron → the deployed app)

- `advance_season()` runs hourly: it closes the OPEN week once all its pool games are FINAL, then opens the next UPCOMING week whose `opens_at` has passed.
- `request_results_sync()` runs every 15 minutes and calls `/api/admin/sync-results` via pg_net with `Bearer CRON_SECRET`, but only while a game is in play. It reads the Vault secrets `cron_secret` and `app_url`, so cron always hits **production**.
- `request_odds_sync()` runs on a fixed schedule and calls `/api/admin/sync-odds`. The Odds API free tier is 500 credits a month, and each sport costs 2 per call, so don't poll it by hand or in loops. `game_lines_latest` / `closing_lines` keep only pre-kickoff lines.
- Season Wrapped (`/wrapped`, `src/lib/wrapped.ts`) stays hidden until an admin turns on `seasons.wrapped_enabled`. It opens once per member per season, tracked in `wrapped_views`, which only the service role can touch.
- Line flags (`pick_line_flags`) mark picks whose line no book ever posted, and send Web Push (`src/lib/push.ts`, VAPID) to admins. `public/sw.js` is served `no-store` on purpose (see `next.config.ts`).

## Database changes

1. Run `supabase migration new <snake_name>`, then write SQL that's safe to run against live data. The headers of existing migrations explain *why*; match that.
2. A new `SECURITY DEFINER` function needs the service-role guard (`if auth.role() is not null and auth.role() <> 'service_role' then raise exception ...`) **and** `revoke execute ... from public`. Revoking only from `anon`/`authenticated` leaves the default PUBLIC grant in place. `CREATE OR REPLACE` keeps the existing ACL.
3. Secrets go in Vault by hand and never in a migration.
4. Apply with `make db-push` (ask first), then `make db-types`. Every client is typed `<Database>`, so stale types break the build.
5. Seeds (`supabase/seeds/dev_seed.sql`, `supabase/seed_2024_historical.sql`) are run by hand in the SQL editor.

## Conventions

- Comments explain **why** (history, failure modes, trade-offs) rather than restating the code. Keep that up, and update a comment when its reasoning changes.
- Commit messages follow `type(scope): imperative summary`. Types are `feat`, `fix`, …; scopes include `picks`, `sync`, `leaderboard`, `audit`, `records`, `lines`, `wrapped`.
- Git flow: feature branch → PR into `develop` (Vercel preview) → PR `develop` into `main` (**production deploy**). Repo: `Hayesdb1742/wager-tracker`.
- The app is mobile-first (an installable PWA used on phones), so check layouts at phone width.

## Where to read more

- `docs/local-startup.md`: setup, the auth model, curl-able admin routes, troubleshooting.
- `docs/database-architecture-review.md` (findings F1–F19) and `docs/database-remediation-backlog.md` (work items W1–W13): known DB issues. Check these before touching RLS, grants, or the scoring functions.
- `openspec/changes/*/specs/`: behavioural specs per capability. Read the relevant one before changing behaviour. The `openspec-*` / `opsx:*` skills manage changes.
- `README.md` describes the rules and scoring correctly, but its **tech stack and "Day 1/Day 2" sections are stale** (Next 14, a Python sync, magic-link login). Trust the code and this file over them.
