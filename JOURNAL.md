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

## 2026-11-22 — Task 3 data layer

- RED first: `packages/db/src/repository.test.ts` failed with `Cannot find module './repository'` (exit 1), then the schema/client/repository/seed implementation made it GREEN (4/4 tests, exit 0).
- Ported v1's nine seed tasks verbatim (all four media kinds, all four statuses, VIDEO is the CC0 flower.mp4). Pure `shuffle`/`dayKey`/`isToday` live in `domain.ts`, exported at `@wall/db/domain` so client bundles never pull the server client.
- Deviation: dropped the `server-only` import from the client. `server-only@0.0.1`'s default export throws in plain Node, which would break the standalone Hono API and tsx seed script. Isolation is enforced at the package-export boundary instead (`@wall/db/domain` for browsers, `@wall/db` for servers).
- `pnpm-workspace.yaml` allow-lists esbuild builds (`onlyBuiltDependencies`) and `pnpm approve-builds esbuild` was run — pnpm 12 blocks esbuild's postinstall by default.
- Added explicit `"types": ["node"]` to the db tsconfig — TS 6.0 did not auto-discover `@types/node` from the package-local node_modules.
- Migration generated at `drizzle/0000_strong_karma.sql`. Gates: test exit 0, `pnpm turbo run check-types` exit 0, `pnpm db:seed` exit 0 ("Seeded 9 tasks", `data/wall.db` created).

## 2026-11-22 — Task 4 Hono contract

- RED first: `apps/api/src/app.test.ts` failed with `Cannot find module './app'` (exit 1); implementing `createApp(repo)` made it GREEN (4/4 tests, exit 0).
- `createApp(repo)` takes an injected `ApiRepo` so tests use a fake and never touch the real DB; `src/index.ts` binds the real `@wall/db` repo and exports `app` — that one app is mounted by Next via `@hono/vercel` and served standalone by `@hono/node-server`.
- Contract: `GET /tasks` (200, JSON list), `POST /tasks` (201, rejects empty text with 400), `PATCH /tasks/:id` (200 for status/text update, 404 for unknown id). Uses Web-standard `Request`/`Response` only.
- `@hono/vercel` is current; `hono/vercel` is deprecated for removal in Hono v5 (Context7 confirmed). Next mount lands in Task 5.
- Smoke gate: `curl localhost:8787/tasks` → HTTP 200, 9 tasks, kinds `[None, image, video, link, pdf, None, image, None, None]`. `pnpm turbo run check-types` exit 0 across 3 packages.

## 2026-11-22 — Task 5 Next.js shell and Hono mount

- Added `apps/next`: Next 15.5.29, React 19.3, runtime-only Tamagui (`TamaguiProvider defaultTheme="light"`), UnoCSS PostCSS scoped to page chrome, `react-native` → `react-native-web` webpack alias, RNW stylesheet injected through `useServerInsertedHTML`. No Tamagui compiler plugin — runtime-only avoids the optimizer risk at this stage.
- UnoCSS through Next needs a CJS shim: Next loads `postcss.config.cjs` with `require()`, but `@unocss/postcss` is ESM exporting a default function. `postcss-unocss.cjs` unwraps `.default`; an ESM config or plugin array fails Next's plugin-shape check.
- `libsql` resolves its native binding with a computed `require`, so webpack tried to bundle `.node`/README files. `serverExternalPackages` alone was insufficient — explicit server externals for `@libsql/client`, `libsql`, `@libsql/*` fixed the build.
- TS 6.0 deprecates `baseUrl`; removed from the Next tsconfig rather than silencing with `ignoreDeprecations`.
- Hono `basePath` must be set at construction: `createApp(repo, '/api')`. Calling `.basePath('/api')` after routes are registered leaves them unprefixed — proven with a direct Hono request test (`/api/tasks` 404 vs 200).
- `turbo.json` makes `check-types` depend on `build`: Next regenerates `.next/types` during build and `tsc` includes that glob, so a parallel run gave TS6053 on transient files. Sequential gate is deterministic.
- Gates: `pnpm --filter @wall/next build` exit 0; runtime `curl /` 200 with page markers, `curl /api/tasks` 200 with 9 tasks and 4 statuses; `pnpm turbo run check-types test build` exit 0, 7/7 tasks, 8 tests.
- Visual proof deferred until the wall renders in Task 7 — a screenshot of the static shell would be throwaway. Screenshots captured against the real surface at final review.

## 2026-11-22 — Task 6 live wall and shared UI

- RED first: `packages/app/src/state.test.ts` failed on missing `@wall/db/domain` link, then on missing `./state` (exit 1). `@wall/db` already exported `./domain`; `pnpm install` wired the workspace. Implementing the pure reducer made 6/6 tests GREEN (exit 0).
- API owns domain mutations; the client store holds only tasks plus UI state (order/seed/tab). `useWall` fetches `/api/tasks`, exposes `loading`/`error`/`reload`, and dispatches into the pure reducer. Empty, loading and error states are honest.
- New `@wall/ui` is presentational with zero Expo imports. `MediaView` takes an optional `preview: ReactNode` so the host app injects real media — web passes DOM `<img>`/`<video>`, native will pass expo modules in Task 9.
- Tamagui 3 `Button` has no `unstyled` prop; explicit `backgroundColor="transparent"`, `borderWidth={0}`, `padding={0}` replaces it. `@wall/app` is browser code — its tsconfig must not declare `types: ["node"]` without the dependency.
- Two visual defects found only by looking at the real surface: (1) config defined `space` as `xs..xl`, so every `$1`–`$4` spacing prop silently resolved to nothing — numeric aliases were added at the token source; (2) `lineHeight={20}` is a CSS multiplier and rendered each task text 320px tall — removed, the font token already supplies 20px. A DOM-count-only check would have passed both.
- `/favicon.ico` 404 was the sole console error; adding `app/icon.svg` made the browser stop requesting it.
- Verification: `pnpm turbo run check-types test build` exit 0 (10/10 tasks, 14 tests: 4 db + 4 api + 6 app). Headless Chrome CDP against the production server: 9 cards, tab counts `All 9 / Today 4 / Done 1`, 2 images + 1 video preview, zero console/page errors, `scrollWidth == innerWidth == 430` at mobile width. Screenshots `wall-desktop.png` and `wall-mobile-430.png` captured after media load.
- Visual proof is in the temp capture dir, not the repo — final before/after assets ship with Task 10.

## 2026-11-22 — Task 7 web actions and web-flow checkpoint

- RED first: `packages/app/src/api.test.ts` failed 4/10 (missing `addTask`/`setTaskStatus`/`setTaskText`); implementing mutation helpers in `api.ts` made it GREEN (10/10). Helpers funnel through one `request()` that throws `ApiError` with the HTTP status, so a failed mutation surfaces a typed boundary error instead of `any`.
- API owns every domain mutation; the client hook only holds tasks plus UI state. `useWall` now exposes async intents `add`/`setStatus`/`edit` alongside `refresh`/`setTab`/`reload`, plus `saving` and `error`. A pending counter drives `saving`; a failed intent sets `error` and leaves state untouched.
- Web composer and edit row are host-specific in `apps/next/app` — never in `@wall/ui`, which stays free of host imports. Added a `testID` to the shared card's Edit button so the real surface is drivable by CDP.
- Done-on-done toggles back to open, giving every status action a reversible path from the card itself; Restore covers snoozed/skipped.
- CDP script pitfall: `Runtime.evaluate` with `returnByValue: true` cannot serialize a DOM element — a `waitFor` predicate returning `querySelector(...)` threw `Object reference chain is too long`. Wrapping the expression in `Boolean(...)` inside the page fixed it.
- Verification: `pnpm turbo run check-types test build` exit 0 (10/10 tasks); after the Edit `testID`, `pnpm turbo run check-types build` exit 0 (7/7). Headless Chrome CDP on the production server with a fresh 9-task DB: 24/24 checks — add (with image kind), Done/Restore/Snooze/Skip against the API, tab filters, reshuffle preserving the card set, edit, reload persistence, no horizontal overflow at 430px, clean console. Screenshots `wall-task7-before.png`, `wall-task7-after.png`, `wall-task7-mobile.png` in the temp capture dir.
- Web flow green; visual proof still ships with Task 10.

## 2026-11-22 — Task 8 Expo shell and shared card on web

- Expo SDK 58 blank TS template scaffolded into `apps/expo/`; template AGENTS.md, .claude, LICENSE, App.tsx, index.ts and scaffold .gitignore removed. SDK 58 auto-configures pnpm monorepos, so no manual Metro config. Router and expo deps taken from the canonical SDK 58 `tabs` template and declared in the Expo manifest, installed from the pnpm root.
- Root layout is a runtime `TamaguiProvider` with `defaultTheme="light"`; no `@tamagui/next-plugin` on the Expo side. Fixture screen renders the shared `WallCard` with no host imports in `@wall/ui`.
- Font defect found only by reading computed styles on the real export: Expo web has no react-native-web global CSS rule, so Tamagui `Text` fell back to `Times` while Next inherited a sans-serif stack. `--f-family` was empty on both — the Tamagui font var is not the mechanism. Fix: export `webFontFamily` from `@wall/config` and inherit it from the Expo root `View` via `Platform.OS === 'web'`; typed with `satisfies ViewStyle & { fontFamily?: string }` so no cast or `any`. One home for the stack, reused by the Tamagui font config.
- Verification: Expo export `pnpm --filter @wall/expo build` exit 0; `npx @expo/agent-cli@latest typecheck` no type errors after the typed-style fix. Raw CDP on the real export: 9/9 checks — cards render, shared card text and snoozed status, header title, sans-serif font, no horizontal overflow at 430px, clean console, screenshot `wall-task8-expo.png`.
- Shared-config regression: `pnpm turbo run check-types test build` exit 0 (12/12 tasks) after reseeding; Next production CDP re-run 24/24 PASS against the rebuilt server. Next paint unchanged.
- No iOS simulator here — native visual proof impossible; shared UI is proven through Next and Expo web and the native gap is named for final review.

## 2026-11-22 — Task 9 live wall on Expo via the Hono contract

- RED first: `packages/app/src/api.test.ts` failed 3/13 on missing `resolveApiBaseUrl`; `apps/api/src/app.test.ts` failed 1/5 on the missing CORS header. Implementing the base-URL resolver (trim, strip trailing slashes, fallback) and adding Hono `cors()` middleware made both GREEN — app 13/13, api 5/5.
- One contract, two hosts: Expo fetches the standalone `@hono/node-server` at `http://localhost:8787` in dev; Next mounts the same Hono app same-origin via `@hono/vercel`. `@wall/app` stays host-free — `resolveApiBaseUrl` owns the one rule for an absolute `EXPO_PUBLIC_API_BASE_URL` vs the relative `/api` default, and is exported from the package barrel.
- Expo host adds a local `Composer` plus an edit row, mirroring Next — host chrome never enters `@wall/ui`. `process.env.EXPO_PUBLIC_API_BASE_URL` is referenced as a static property so Metro inlines it; verified in the bundle and no `libsql`/`drizzle` imports leaked into the Expo graph.
- Visual defect from the real surface: adding an in-screen title created a duplicate "Reminder Wall" (router Stack header + screen heading). Fixed with `headerShown: false` on the single-screen Stack; the in-screen heading is now the one title.
- Verifier pitfalls: the Task 8 fixture text was copied from seed task `t1`, so "no fixture text" was an invalid discriminator — switched to fixture card IDs (`card-preview-*`). Deleting the DB file under a running API orphans its libSQL handle (stale 10-task state); reseed only after stopping the API, then restart. A one-off 500 in a console check was transient external media; adding Network capture proved the final run clean.
- Verification: Expo export exit 0 with the URL inlined and no SQLite imports; Expo typecheck clean; full gate `pnpm turbo run check-types test build` exit 0 (12/12). Raw CDP on the real export against the standalone API: 27/27 — live data (no fixtures), add with image kind, Done/Restore/Snooze/Skip against the API, tab filters, reshuffle, edit, reload persistence, sans-serif font, no horizontal overflow at 430px, clean console/network. Screenshots `wall-task9-before.png`, `wall-task9-after.png`, `wall-task9-mobile.png` in the temp capture dir.
- Cross-platform parity checkpoint: shared `@wall/ui` + `@wall/app` + one Hono contract proven through both Next and Expo web. Expo media still renders the honest `MediaView` fallback on web (Next injects DOM previews; native will inject expo modules) — named as a native gap for final review. No iOS simulator here.

## 2026-11-22 — Task 10 records, real lint gate, final close

- The plan named `lint` but no workspace defined a lint script: `turbo run lint` reported 9/9 "successful" with everything cached while linting nothing. Replaced root `lint` with `oxlint apps packages` and added `oxlint ^1.94.0` as a devDependency so the strict-TS pipeline has a real gate; `pnpm install` updated the lockfile.
- First real lint run: 3 warnings, 0 errors. Two were genuine unused imports — `Status` in `packages/db/src/schema.ts` and `YStack` in `packages/ui/src/wall-card.tsx` — removed. The third is a triple-slash reference in Next-generated `apps/next/next-env.d.ts`; left as-is because it is generated output, not a source defect.
- Final fresh gates after the fixes: `pnpm turbo run check-types test build` exit 0 — 12/12 tasks, 0 cached (full re-run, not a cache replay); `pnpm lint` exit 0 — only the benign `next-env.d.ts` warning. Working tree contains only the four Task 10 files plus the records; commit staged atomically, no push.
- Close checkpoint: evidence on disk, ready for owner review. Native visual proof remains impossible here (no iOS simulator); shared UI is proven through Next and Expo web with live CDP runs (24/24 and 27/27) and before/after screenshots in the temp capture dir. Publishing needs owner yes.

## 2026-11-22 — curate saved-link seed and add mediaTarget

- Owner directive: "curated links... not too generic like real dataset of like miscellaneous to represent mymind.com content and such." Replaces picsum.photos / docs.expo.dev / dummy.pdf filler with 12 verified real URLs.
- RED first: `packages/db/src/domain.test.ts` failed `TypeError: mediaTarget is not a function` (exit 1); a 3-line helper choosing `url` for links and `uri` otherwise made it GREEN (5/5).
- RED first: `packages/db/src/repository.test.ts` failed 3/6 — 9 tasks not 12, generic domains, wrong no-reseed count. Rewriting `seed.ts` with the curated set made it GREEN (6/6). The spec pins the exact domain set and rejects placeholder URL patterns.
- Curated set: nngroup.com ten heuristics, are.na, paulgraham.com, MDN container queries, mymind.com, open.spotify.com; Unsplash balcony/food/beach images; MDN flower.mp4; arXiv 1706.03762. Every URL verified with `curl -w '%{http_code} %{content_type}'` before use; rfc-editor.org/rfc/rfc8259.pdf returned 404 and was rejected.
- `createTask` defaults now carry curated media instead of placeholders, so a composer-added card is never generic either.
- `packages/db/scripts/seed.ts` logged a hardcoded "Seeded 9 tasks"; now prints the real count from `repo.list()`. Verified "Seeded 12 tasks".

## 2026-11-22 — open media on both hosts and verify production interactivity

- `MediaView` accepts an optional `testID`; `WallCard` passes `media-${task.id}` so the real DOM is drivable without relying on fixture text.
- Next host calls `window.open(mediaTarget(media), '_blank', 'noopener,noreferrer')`; Expo host calls `Linking.openURL(mediaTarget(media))`. The shared helper owns the link-vs-URI rule; hosts only supply the platform opener.
- Full gate: `pnpm turbo run check-types test build` exit 0 (12/12), `pnpm lint` exit 0 — the only warning is the generated `apps/next/next-env.d.ts` triple-slash reference.
- Production/static CDP 32/32 on Next (`localhost:3000`) and 32/32 on Expo web static export (`localhost:3001`): All 12 / Today 5 / Done 1, both filters, link and image opening, composer add with image kind, Done/Restore/Snooze/Skip against the API, reshuffle, edit, reload persistence, no overflow at 430px, clean console.
- Storage restart PASS: API killed and restarted; mutated 13-task state byte-identical (`count`, `id`, `status`, `text`).
- Reseed pitfall sharpened: deleting `data/wall.db` orphans the libSQL handle in BOTH the standalone API and the running Next server. After three reseeds `localhost:3000/api/tasks` still served 13 stale tasks while the standalone API served 12. Restarting `next start` fixed it — final screenshots show All 12 / Today 5 / Done 1.
- Early blank image previews were capture timing, not a defect: Chrome reports `naturalWidth: 1200` and `fetch 200` for all Unsplash URLs. Settled captures: `wall-task11-next-curated.png`, `-today.png`, `-done.png`, `-mobile-settled.png` in the temp capture dir.
- Native visual proof remains impossible here (no iOS simulator); shared UI is proven through Next production and Expo web static export. Publishing needs owner yes; nothing pushed.

## 2026-11-22 — publish to remote

- Owner directive: "start the server and push everything to remote". Servers were already up and healthy (Next 3000, Expo static 3001, API 8787, Chrome CDP 9222).
- Monorepo had no remote; created private `stussysenik/reminder-wall-monorepo` (matches the owner's private-repo pattern) with default branch `main`, added `origin`, pushed both `main` (`e1cf703`) and `feat/cross-platform-wall` (`9a6d73f`).
- Pre-push hooks ran the full test suite on both pushes: all green.
- ULTIMATE.md `main` pushed `127540f..21ddc27` to its own origin.
- Read-back via `git ls-remote origin` matched local heads on all three refs. DOCS.md Active updated: the "no remote / nothing pushed" line is now stale.

## 2026-11-22 — media-kind filter (image / video / link / PDF)

- Owner directive: "fix the image video link pdf filter.... make sure it all updatew". Root cause: no media-kind filter existed anywhere — only All/Today/Done tabs; the composer's Image/Video/Link/PDF buttons only set the type of a new reminder. "Fix" meant build the missing filter.
- Decision: a second filter dimension next to the tabs — one All/Image/Video/Link/PDF chip row. Selecting a kind narrows cards and tab counts; selecting a tab narrows the per-kind chip counts. Both surfaces share one `@wall/ui` `MediaFilterRow`; hosts stay dumb.
- RED first: `packages/app/src/state.test.ts` media-filter suite failed 5/18 (`mediaCounts is not a function`, `Cannot read properties of undefined (reading 'tasks')`). Root-cause fix in `state.ts`: `WallState.mediaFilter`, `mediaFilter` action, `inTab`/`inMedia` predicates, combined `visibleTasks`, filtered `tabCounts`, new `mediaCounts`. GREEN 18/18.
- Wiring: exported `mediaCounts` from `@wall/app`, added `setMediaFilter` to `WallController`, exported `MediaFilterRow` from `@wall/ui`, wired both Next and Expo hosts.
- Full gate: `pnpm turbo run check-types test build` exit 0 (12/12); `pnpm lint` exit 0 — only the benign generated `apps/next/next-env.d.ts` warning.
- Stale-layer diagnoses: first CDP run served an old Next bundle (`media filter row rendered` FAIL + null `textContent`); killed PIDs 92961/93006, restarted `next start` (PID 94278) and disabled CDP cache with `?t=` cache-busting. Expo `dist` already carried the row. Two verifier expectations were wrong, not the product: chips reflect the active tab (`today`); `net::ERR_ABORTED` is navigation noise.
- Final CDP 40/40 on Next 3000 and 40/40 on Expo static 3001: All 12 / Today 5 / Done 1; chips Image 3 / Video 1 / Link 6 / PDF 1; Image All 3/Today 1/Done 0, Video 1/1/0, Link 6/2/1, PDF 1/0/0; Image+Today composes 1 card; filtered mutation moved Done to 2 then restored; mobile 430px no overflow; clean console. DB left pristine (12/5/1).
- Visual proof: `wall-filter-next-before.png` (All 12, `All` underlined) and `wall-filter-next-after-pdf.png` (All 1/Today 0/Done 0, `PDF` underlined, one PDF card) in the temp capture dir, plus Expo and mobile captures. Native visual proof still impossible here (no iOS simulator); shared UI proven through both web surfaces. Publishing needs owner yes; nothing pushed for this change.

## 2026-11-22 — publish media filter

- Supersedes the "nothing pushed for this change" line in the media-kind filter entry above — owner gave explicit yes this turn ("yes yes and start the server").
- Pushed `feat/cross-platform-wall` `38fcd87..8500e1a`; `git ls-remote origin` read back `8500e1a`, identical to local HEAD. `main` unchanged at `e1cf703`. Pre-push hook ran the full suite — app 18/18, API 5/5, DB 6/6 — all green.
- Servers already live, no restart needed: Next 3000 serves fresh `media-filter-row` markup (200), Expo static 3001 (200), standalone API 8787 `/tasks` (200, 12 tasks), Chrome CDP 9222 (200). The `:8787/` 404 is the bare API root, not a route; `/tasks` is the contract.

## 2026-11-22 — label composer vs filter rows

- Report: "the filtering is still not working... it doesn't limit the feed to the filtered group". Real-screen capture showed the composer's Link chip selected while the filter row stayed on All — the feed correctly showed every card. Root cause was UI ambiguity, not filter logic: `kind-*` chips set the type of a NEW reminder; `media-*` chips in `MediaFilterRow` do the filtering.
- Decision: label both rows. `packages/ui/src/media-filter-row.tsx` adds "Filter" (`testID="filter-label"`); both `apps/next/app/composer.tsx` and `apps/expo/src/composer.tsx` add "Attach" (`testID="attach-label"`). Composer picker kept; no behavior change to either control.
- Verifier hardened: CDP asserts both labels, and asserts clicking `kind-link` does NOT narrow the feed. Counts derive from the API, not a hardcoded 12 — the live DB now has 13 tasks including the owner-added `i need to wash dishes` (source `you`), which previously produced three false FAILs.
- Gate: `pnpm turbo run check-types test build` exit 0 (12/12); `pnpm lint` exit 0 — only the benign generated `apps/next/next-env.d.ts` warning. Re-run fresh in the closing turn with the same result.
- CDP 43/43 on Next 3000 and 43/43 on Expo static 3001, re-run fresh in the closing turn; all four servers 200 (Next, Expo static, API, Chrome CDP).
- Visual proof web-only: `wall-filter-next-before.png` (All 13) and `wall-filter-next-after-pdf.png` (Filter PDF 1 selected, one PDF card) in the temp capture dir. Native visual proof still impossible here (no iOS simulator); shared UI proven through both web surfaces.
- Publishing needs a fresh owner yes — the prior yes applied only to `8500e1a`. This change is committed locally but NOT pushed.

## 2026-11-22 — publish filter labels

- Supersedes the "committed locally but NOT pushed" line in the label composer vs filter rows entry above — owner gave explicit yes this turn ("great push to remote").
- Pushed `feat/cross-platform-wall` `8500e1a..4884e55`; `git ls-remote origin refs/heads/feat/cross-platform-wall` read back `4884e557a6b10a463bf4ca46a2688314e9c96720`, identical to local HEAD. `main` unchanged at `e1cf7031bf11cd729be5ab3124be83a92adadd42`.
- Pre-push hook ran the full test suite — app 18/18, API 5/5, DB 6/6 — all green; `PUSH_EXIT=0`.
- Servers untouched and still live: Next 3000, Expo static 3001, API 8787 `/tasks`, Chrome CDP 9222 all HTTP 200.
