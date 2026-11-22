# Implementation Plan: Cross-platform Reminder Wall

Source spec: owner directive 2026-11-22 (stack message + pasted analysis); `../IDEA.md` seed — "refresh see your content".

## Context

Port the working local-first reminder wall into a pnpm + Turborepo monorepo spanning Next.js web and Expo mobile. Tamagui owns shared UI and design tokens; UnoCSS is scoped to web-only page chrome; Drizzle + libSQL/Turso own persistence. Hono owns one runtime-agnostic API contract that both clients consume. A local `file:` database keeps it runnable with no credentials; remote Turso is opt-in through env vars.

Scope calls — owner may veto any one:

- New sibling repo `reminder-wall-monorepo/`; `reminder-wall/` stays intact as working v1
- Port the reminder-wall app, not a generic starter
- No Solito — not in the directive; thin platform route shells carry navigation
- Hono owns the API — one Hono app mounted into Next.js via `@hono/vercel` and served standalone via `@hono/node-server`; both web and Expo fetch the same contract
- Keep the pure shuffle and the Done / Snooze / Skip / Edit / Restore actions
- The ledger lives in `DOCS.md ## Tasks` per the house mandate, so there is no second `tasks/todo.md`

```mermaid
flowchart TD
    CFG["packages/config<br/>Tamagui tokens"]
    UI["packages/ui<br/>Tamagui components"]
    DB["packages/db<br/>Drizzle + libSQL"]
    APP["packages/app<br/>wall feature + store"]
    API["apps/api<br/>Hono contract"]
    NEXT["apps/next<br/>UnoCSS + mounts Hono"]
    EXPO["apps/expo<br/>SDK 58 screen shell"]
    CFG --> UI
    DB --> APP
    UI --> APP
    APP --> NEXT
    APP --> EXPO
    DB --> API
    API --> NEXT
    API --> EXPO
```

## Architecture Decisions

- **pnpm workspaces + Turborepo 2** — `turbo.json` with `build`, `check-types`, `lint`, `dev`; `dependsOn: ["^build"]` for build, persistent cache-free dev.
- **Tamagui owns shared components** — `packages/config` holds tokens/themes, `packages/ui` holds Card / Composer / Tabs / ActionRow. UnoCSS never enters `packages/ui` or the Expo app.
- **UnoCSS is web-only** — `@unocss/postcss` + `presetWind3` in `apps/next`, scanning `app/**/*`; `@unocss;` directive in the global stylesheet. It styles page chrome and layout only.
- **Drizzle + libSQL, local by default** — `createClient({ url: 'file:...' })`; `libsql://` + auth token only when env vars are set. Drizzle client stays server-only via a `server-only` import.
- **One Hono contract, two hosts** — `apps/api` exports a Hono app backed by `@wall/db`. Next.js mounts it at `app/api/[[...route]]/route.ts` with `@hono/vercel` `handle`; a standalone `@hono/node-server` serves the same app for Expo. Mobile never needs a native SQLite driver.
- **Runtime-agnostic API** — the Hono app uses Web-standard `Request`/`Response` only, so it runs unchanged on Node, Vercel/Next, Workers or Deno. `@hono/vercel` is current; `hono/vercel` is deprecated for removal in Hono v5.
- **Thin route shells** — `apps/next/app/page.tsx` and `apps/expo/app/index.tsx` render the same `packages/app` screen; no Solito navigation layer.
- **Shuffle stays client-side and pure** — refresh passes a new seed; no server ranking.

## Task List

### Phase 1 — Foundation

- [ ] **Task 1: Monorepo scaffold** — root `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `.gitignore`. Accept: `pnpm install` and `pnpm turbo run check-types` both exit 0. Verify: install output, turbo summary with 0 errors. Files: 6. Dep: none.
- [ ] **Task 2: Design tokens** — `packages/config` Tamagui `createTamagui` config with light tokens from `reminder-wall/src/theme.ts` and `TamaguiCustomConfig` augmentation. Accept: exported config typechecks; tokens are the only colour source. Verify: `check-types`. Dep: 1.
- [ ] **Task 3: Data layer** — `packages/db`: `tasks` table, seeded libSQL client (`file:` default, remote via env), `drizzle-kit` config (`dialect: turso`), migration, `listTasks / addTask / setStatus`, seed to nine tasks. Accept: `db:seed` then a `select` returns 9 rows. Verify: CLI output. Dep: 1.
- [ ] **Task 4: Hono API** — `apps/api` exports one Hono app with `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id` backed by `@wall/db`; `dev` script serves it with `@hono/node-server` on a configurable port. Accept: standalone server returns 9 seeded tasks as JSON; typecheck exit 0. Verify: `curl localhost:8787/tasks` + gate output. Dep: 3.

**Checkpoint: Foundation** — install, typecheck, DB seed and API smoke all green; review with owner before Phase 2.

### Phase 2 — Web vertical slice

- [ ] **Task 5: Next.js shell** — App Router app, UnoCSS + PostCSS config, Tamagui provider in `layout.tsx`, static wall page, `app/api/[[...route]]/route.ts` mounting the Hono app via `@hono/vercel` `handle`. Accept: `pnpm --filter next build` exit 0; page renders at 430px and desktop with no overflow; `/api/tasks` reaches `@wall/db`. Verify: build + CDP screenshot + API response. Dep: 2, 4.
- [ ] **Task 6: Live wall on web** — page fetches the mounted `/api/tasks` and renders shared Tamagui Card from live rows, not fixtures. Accept: 9 cards render from the DB. Verify: DOM count + API response. Dep: 4, 5.
- [ ] **Task 7: Actions on web** — Composer add, Done / Snooze / Skip / Restore, Tabs, refresh reshuffle. Accept: each action changes persisted state; refresh changes order. Verify: CDP interaction script, all checks green. Dep: 6.

**Checkpoint: Web** — full flow works on web with real DB; visual proof captured.

### Phase 3 — Mobile vertical slice

- [ ] **Task 8: Expo shell** — SDK 58 app, Metro monorepo `watchFolders` / `nodeModulesPaths`, Tamagui provider, one screen rendering the shared Card. Accept: typecheck and web bundle exit 0. Verify: `agent-cli typecheck` + bundle. Dep: 2, 5.
- [ ] **Task 9: Live wall on Expo** — fetch the Hono contract from a configurable base URL (standalone server in dev, deployed API in prod), Composer and actions, refresh. Accept: no native SQLite import in the Expo graph; API base URL configurable. Verify: bundle graph grep + runtime tree where a device allows. Dep: 7, 8.

**Checkpoint: Cross-platform** — same shared components and same Hono contract serve both; native runtime gap named explicitly.

### Phase 4 — Close

- [ ] **Task 10: Records and gates** — journal dated entries, board update, final `turbo run build check-types lint`, atomic commits. Accept: clean tree, gates green, no push. Verify: git log + gate output. Dep: 9.

**Checkpoint: Complete** — evidence on disk, ready for owner review.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Tamagui Next plugin vs React 19 / Next 15+ | High | Prove with a real build in Task 5; fall back to starter-free style turbopack aliases (no plugin) |
| Expo Metro monorepo resolution | High | Use versioned Expo monorepo docs; verify the bundle in Task 8 |
| `@libsql/client` native binding in Next server bundle | Medium | Pin `@libsql/client/node`, server-only import, prove with Task 5 API call |
| Hono app imported into two hosts drifts | Medium | One exported app in `apps/api`; Next mounts it with `@hono/vercel`, Expo fetches it over HTTP — no duplicated handlers |
| `@hono/vercel` removed in Hono v5 | Low | Pin `@hono/vercel` (not deprecated `hono/vercel`); upgrade path is the Vercel adapter, not a rewrite |
| No iOS simulator on this machine | Medium | Native visual verification impossible; prove shared UI through the Next app and name the gap |
| Remote Turso credentials absent | Low | Local `file:` DB is the default; remote is env-gated only |

## Open Questions

- None that block Task 1. The scope calls in Context are the only review points; veto any before implementation starts.
