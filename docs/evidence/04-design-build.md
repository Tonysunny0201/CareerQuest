# DESIGN / BUILD evidence

### 2026-12-08 — DESIGN / BUILD — Original animated pixel scenery
- Model used: Codex, GPT-6 family; exact served model identifier is not exposed in this session.
- Reasoning effort (low / medium / high): Not exposed; no verified runtime effort setting is available to report.
- Why this model and effort for this task: Used the provided Codex session for visual-reference interpretation, reusable component design, animation lifecycle and accessibility tests. These concerns warrant high-effort review under AGENTS.md; that recommendation is not a claim about the hidden runtime setting.
- Prompt / approach (1–3 lines): Read AGENTS.md, decisions and the Stitch mockups. Draw original layered SVG/CSS scenery, implement full/calm and four palettes, gate animation on preference/visibility, then integrate a saved display toggle and test the behavior.
- Outcome (what changed, link to commit/PR): Reusable GameBackground, motion hook, title integration and saved display setting. Commits: `104cf64` (scene/palettes), `547c4d4` (integration/settings), `8bfac5e` (tests). Lint, 53 tests and build passed. No dependencies added and no deployment claimed.
- What I'd do differently: Review the opaque content surfaces alongside the landscape from the start; foreground contrast must stay independent of the selected time-of-day palette.

## Browser verification

- Existing `npm run dev` server at http://localhost:5173/ served the updated title via Vite hot reload.
- Inspected 1280×800 desktop and 375×812 mobile layouts. Content width equaled client width at both sizes (1265/1265 and 360/360 excluding scrollbars); no horizontal overflow.
- Observed outlined stepped clouds, square sun, slow hills, two flocks at different heights and brick ground. Computed CSS confirmed 150/85-second cloud loops, 320/200-second hill loops, 42/59-second flights and 0.72-second `steps(4)` wings. The full scene has 71 descendants.
- Opened Display settings, toggled Animated background with Space and verified every animated element computed `animation-name: none`. Reload retained the disabled choice. Restored the checkbox to enabled afterwards and reset the viewport override.
- Muted hero paragraph contrast measured 10.848:1 against its opaque panel; foreground panel/text colors are independent of scene theme.
- Browser console returned no errors or warnings. Visibility and reduced-motion transitions are covered by deterministic component tests; no OS accessibility settings were changed for this check.

## Lint

`npm run lint`: first attempt found `no-unexpected-multiline` in a parameterized persistence test. Corrected the call formatting. Final run exited 0: ESLint with zero warnings and strict TypeScript checking passed.

## Tests

`npm run test`: final run exited 0, **4 files / 53 tests passed** (26.66s reported), including eight variant/theme cases, reduced-motion enable/disable changes, the static override, hidden-tab pause/resume, listener cleanup, fewer clouds/no birds in calm mode, saved-setting remount and invalid/blocked storage.

## Build

`npm run build`: final run exited 0, 480 modules built in 1.12s. Output: 8.37 kB CSS (2.46 kB gzip), 227.17 kB JS (71.38 kB gzip), plus the existing local fonts. No build warnings.

`git diff --check`: passed. The pre-existing, untracked docs/design/ mockups were used as references and left untouched.
