# DOCS — developer board

## Active

- Target: pnpm + Turborepo monorepo with Next.js web and Expo mobile, Tamagui shared UI, UnoCSS web chrome, Drizzle + libSQL/Turso data.
- Hono API: `apps/api` owns the `/tasks` contract; Next.js mounts it via `@hono/vercel`, Expo fetches the standalone `@hono/node-server`.
- Plan: `tasks/plan.md`. Ledger: this file's `## Tasks` section (single ledger per the house mandate).
- Local `file:` libSQL DB by default; remote Turso only when env vars are present.
- No iOS simulator on this machine — verify shared UI through the Next.js app and name the native gap.
- Remote `origin` = `github.com/stussysenik/reminder-wall-monorepo` (private), default branch `main`; both `main` and `feat/cross-platform-wall` pushed and read back. ULTIMATE.md `main` pushed to its own origin.

## Tasks

- [x] 2026-11-22 — Task 1: monorepo scaffold (pnpm workspace, turbo.json, tsconfig base)
- [x] 2026-11-22 — Task 2: Tamagui tokens in packages/config
- [x] 2026-11-22 — Task 3: Drizzle schema, libSQL client, seed in packages/db
- [x] 2026-11-22 — Task 4: Hono API in apps/api with /tasks contract and standalone serve
- [x] 2026-11-22 — Checkpoint: Foundation green (install, typecheck, seed, API smoke)
- [x] 2026-11-22 — Task 5: Next.js shell with UnoCSS, Tamagui provider, Hono mount
- [x] 2026-11-22 — Task 6: live wall from DB via mounted /api/tasks
- [x] 2026-11-22 — Task 7: composer, actions, tabs, refresh reshuffle on web
- [x] 2026-11-22 — Checkpoint: Web flow green (CDP 24/24)
- [x] 2026-11-22 — Task 8: Expo shell with Metro monorepo config and shared Card
- [x] 2026-11-22 — Task 9: live wall on Expo via the Hono contract
- [x] 2026-11-22 — Checkpoint: Cross-platform parity (shared UI + shared contract)
- [x] 2026-11-22 — Task 10: records, final gates, atomic commits
- [x] 2026-11-22 — Checkpoint: Complete (evidence on disk, ready for owner review)
- [x] 2026-11-22 — Task 11: curated real-link seed and mediaTarget helper
- [x] 2026-11-22 — Checkpoint: Production interactivity green (CDP 32/32 web + 32/32 Expo static)
- [x] 2026-11-22 — Task 12: media-kind filter with composed tab and chip counts
- [x] 2026-11-22 — Checkpoint: Media filter green (CDP 40/40 web + 40/40 Expo static)
- [x] 2026-11-22 — Checkpoint: Filter labels green (CDP 43/43 web + 43/43 Expo static)
