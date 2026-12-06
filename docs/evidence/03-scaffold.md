# Scaffold evidence

### 2026-12-06 — BUILD / TEST — Establish the CareerQuest foundation
- Model used: Codex, GPT-6 family; exact served model identifier is not exposed.
- Reasoning effort (low / medium / high): Not exposed; no verified runtime setting available.
- Why this model and effort for this task: Used the provided Codex session for the authorized scaffold and content-schema validation. Model and effort were not independently selected.
- Prompt / approach (1–3 lines): Revise content cadence, simplify persistence and schedule game feel first. Scaffold React/Vite/strict TS, state wiring, retro controls/title, tests and content-only Zod schemas in small commits.
- Outcome (what changed, link to commit/PR): Updated the plan, scaffolded the app, added retro controls/title and content-only Zod validation. Seven focused commits are listed below; final lint, 32 tests and production build passed. No deploy is claimed.
- What I'd do differently: Check registry access before the initial install; the restricted attempt produced no install and was cancelled, then retried with network access.

## Commands and results

- `node --version`: v22.14.0; `npm --version`: 10.9.2.
- `npm install react react-dom motion zod @fontsource/press-start-2p`: initial restricted attempt cancelled after no progress; network-enabled retry succeeded, 9 packages added and 0 vulnerabilities reported.
- `npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/node vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom eslint@^9 @eslint/js@^9 typescript-eslint globals eslint-plugin-react-hooks eslint-plugin-react-refresh`: succeeded, 244 packages added, 0 vulnerabilities; npm flagged ESLint 9 as unsupported.
- `npm install -D eslint@latest @eslint/js@latest`: succeeded, updated to the supported release, 0 vulnerabilities. package-lock.json records the resolved toolchain.

## Commits

- `07eda9b` — docs: revise content cadence persistence and game feel.
- `2eecff2` — chore: set up Vite TypeScript lint and test scripts.
- `068264f` — chore: organize folders and wire game context.
- `7e41f43` — feat: add retro palette font and pixel controls.
- `8b7edce` — feat: add title screen placeholder and quest preview.
- `bb7ea9b` — test: cover title preview keyboard navigation.
- `bb98ea9` — feat: validate topic content with Zod schemas and tests.

These are local commit references; no PR or push was requested. This evidence is finalized in a following documentation commit.

## Lint

`npm run lint` runs `eslint . --max-warnings 0 && tsc -b`.

The first schema-test run failed on five unused destructuring bindings in a test fixture. Replaced the destructuring with explicit common fields. Final run: exit 0, no lint warnings or TypeScript errors.

## Tests

`npm run test` runs `vitest run`.

First test commit: 1 test passed, covering keyboard-only open/close, expanded state and retained focus. Final run: exit 0, **2 files / 32 tests passed** (7.80s reported). Schema tests accept the exact JSON example from decisions.md and valid scenario/ordering fixtures, then reject malformed choices, hints, XP, sources, fix slots, ordering references and topic versions/rank/mission IDs. Test-only partial topics are not shipped learning content.

## Build

`npm run build` runs `tsc -b && vite build`.

Final run: exit 0; Vite 8.4.1 built 475 modules. Output includes local WOFF/WOFF2 fonts, 3.26 kB CSS and 222.58 kB JS (69.84 kB gzip). No build warnings. Zod and fixtures are tested independently and are not wired into a playable topic loader yet.

## Browser verification

- `npm run dev -- --host 127.0.0.1` was forwarded by this shell as `vite 127.0.0.1`; stopped it and used `npm run dev` instead.
- Sandboxed `npm run dev` started, but the in-app browser timed out/refused local access. Restarted the same command outside sandbox network isolation; the browser then loaded http://localhost:5173/ successfully.
- Inspected the title at **1280×800** and **375×812**. The local pixel font, palette, button, panel and ground strip rendered; the mobile title stacked as intended. Measured content width equaled viewport client width at both sizes (1265/1265 and 360/360, excluding scrollbars): no horizontal overflow.
- Clicked Preview adventure on desktop and closed it with Enter at mobile width. Expanded/collapsed state matched visible content; focus remained on the control. The measured control height was 56.6 CSS px, above the 48px minimum.
- Browser console inspection returned no errors or warnings. Temporary viewport override was reset.
- Title is intentionally static for this scaffold; animated title, completion pops, flag, fanfare and muted effects remain planned for Weeks 2–3. No actual audio or progress storage is implemented yet.

## Other verification and limits

- `git diff --check`: exit 0.
- `npm ls --depth=0`: exit 0; dependency tree resolves without missing/invalid dependencies. Final install audit reported 0 vulnerabilities.
- Resolved runtime stack: React/React DOM 19.3.1, Motion 15.0.1, Zod 4.6.7, Fontsource Press Start 2P 5.3.1. Tooling includes Vite 8.4.1, TypeScript 6.0.3, Vitest 5.1.2 and ESLint 10.16.0; package-lock.json records all versions.
- No persistence, renderer, complete topic, gameplay or live Vercel deploy is claimed. Existing planning-stage unavailable-check results are historical; this entry records the now-working scaffold checks.
