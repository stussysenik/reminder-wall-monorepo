# Journal — Cross-platform Reminder Wall

Append-only. One dated entry per change; a changed mind is a new entry that marks the old one superseded.

## 2026-11-22 — adopt the cross-platform stack

- Owner directive: Next.js + Turborepo + Drizzle + Turso + Expo, UnoCSS for web CSS, Tamagui for shared cross-platform UI. This supersedes the v1 "local-first, no backend" shape for the port; `reminder-wall/` stays intact as the working v1.
- New sibling repo `reminder-wall-monorepo/` chosen over rewriting `reminder-wall/`: non-destructive and reversible, per the smallest-correct-diff rule.
- No Solito and no Hono: neither is in the directive. Thin platform route shells and Next.js route handlers carry navigation and the API contract.
- Local `file:` libSQL DB is the default so the project runs with no credentials; remote Turso is opt-in through env vars. This preserves pick-up-and-play.
- UnoCSS scoped to `apps/next` page chrome only; Tamagui owns `packages/ui` so React Native never sees CSS classes.
- Docs first: current patterns confirmed from Tamagui, UnoCSS, Drizzle, libSQL and Turborepo docs before the plan was written.
- No iOS simulator here; shared UI will be verified through the Next.js app and the native runtime gap will be stated, not hidden.

## 2026-11-22 — add Hono as the shared API layer

- Owner added Hono: "so that we can both cover web + mobile... in a really good cross-platform manner." This supersedes the Hono half of the 2026-11-22 "No Solito and no Hono" entry above; the Solito half stands — still no navigation abstraction.
- `apps/api` exports one Hono app backed by `@wall/db`: Next.js mounts it at `app/api/[[...route]]/route.ts` with `@hono/vercel` `handle`, and `@hono/node-server` serves the identical app standalone for Expo. One contract, two hosts, no duplicated handlers.
- Context7 confirmed `hono/vercel` is deprecated for removal in Hono v5 — use `@hono/vercel`. `handle(app)` returns a Web-standard Request→Response function, so it drops into a Next.js catch-all route.
- Web fetches same-origin `/api/tasks`; Expo fetches the standalone Hono base URL from config. Mobile keeps no native SQLite driver.
- Plan renumbered 9 → 10 tasks; new Task 4 is the Hono API with a `curl` smoke test before any UI work.

## 2026-11-22 — Task 1 monorepo scaffold

- Root `package.json`, `pnpm-workspace.yaml` (`apps/*`, `packages/*`), `turbo.json` (Turbo 2 `tasks` schema), `tsconfig.base.json`, `.gitignore` written.
- Pinned TypeScript `~6.0.3` to match working v1; current latest is 7.0.2, not adopted.
- Gates: `pnpm install` exit 0 (39 packages); `pnpm turbo run check-types` exit 0 (no packages define the task yet — expected at scaffold stage).
- Greenfield git on `main`; docs commit `e1cf703`; working branch `feat/cross-platform-wall`. Nothing pushed.

## 2026-11-22 — Task 2 design tokens

- `packages/config` exports `createTamagui` config, `createTokens`, and the `TamaguiCustomConfig` augmentation so `$`-tokens are typed everywhere.
- Ported all v1 light tokens verbatim: 10 colours, 5 space steps, 4 radii, 4 type sizes (as font steps 1–4). Tokens are the only colour source; no hex lives in components.
- Light theme also carries Tamagui's standard `background`/`color`/`borderColor`/`shadowColor` keys so core components resolve without extra overrides.
- Config-only change: no behavioural test, gate is `pnpm turbo run check-types` exit 0. Peer warnings from Tamagui are non-blocking.
