# Title polish evidence

### 2026-12-08 — DESIGN / BUILD / TEST — One-viewport title and pixel character polish
- Model used: [FILL IN]
- Reasoning effort (low / medium / high): [FILL IN]
- Why this model and effort for this task: [FILL IN]
- Prompt / approach (1–3 lines): Read AGENTS.md and decisions, inspect the Stitch title, and consolidate the title into one panel. Move settings into a HUD dialog, reserve safe scenery lanes, and draw an original idle player with bobbing coins. Verify keyboard behavior, motion gates and portrait/landscape viewport fit.
- Outcome (what changed, link to commit/PR): `2b575d9` adds the main-panel layout, HUD controls and modal settings. `c48ec3b` adds the pixel player, coin motion, bird sizing/safe lanes, focus wrapping and further tests. Final lint, 56 tests and build passed. No new dependencies or deployment.
- What I'd do differently: Include very short landscape and modal focus wrapping in the first visual pass; those checks caught a player/panel overlap and a browser focus-boundary issue before finalizing.

## Browser checks

- Used the existing `npm run dev` server at http://localhost:5173/ with Vite hot reload.
- Checked 1280×800, 375×812, 320×568, 667×375, 568×280 and 480×280. Page scroll width/height matched client width/height at every size; no page scrollbar or clipped panel. In short landscape, adjusted the layout to give the player a side gutter rather than overlap the panel.
- Measured cloud-strip and sun tops below HUD bottom; the bird lane's clipped bottom is above the panel top. Verified enlarged birds at 42×28px. The ground's lower edge matches the viewport bottom, and player feet meet its upper edge.
- Sky-band computed heights followed viewport height (e.g. 259.84px at 812px tall and 89.6px at 280px tall). No page-height dependence.
- Opened the small settings dialog from the gear icon; confirmed native modal state, explicit Tab wrapping, Escape close and focus return. Toggled animation off, observed all three coins plus player compute animation-name none, and confirmed the choice persisted after reload. Restored animation afterwards.
- Activated Press Start with Enter; the same main panel announced that mission selection is coming next, with no extra preview/footer panel.
- Browser console returned no errors/warnings. Temporary viewport overrides were reset.

## Lint

`npm run lint`: final run exited 0 (ESLint with zero warnings plus strict TypeScript checking). Earlier checking identified an unsupported `fireEvent.cancel` test helper; replaced it with dispatch of a cancelable native cancel event.

## Tests

`npm run test`: final run exited 0, **4 files / 56 tests passed** (25.39s reported). Covers prior schema/scenery/persistence behavior plus title keyboard/start interaction, default-muted sound preference, modal focus return/Tab wrapping/cancel, saved setting across remount, and reduced-motion/visibility gates for player and coins.

## Build

`npm run build`: final run exited 0, 482 modules built in 835ms. Output: 12.17 kB CSS (3.43 kB gzip), 229.34 kB JS (71.94 kB gzip), plus the existing local fonts. No build warnings.

`git diff --check`: passed. Protected reference paths were compared against the pre-polish commit and have no changes.

## Protected references

No changes to docs/design/ or docs/evidence/04-design-build.md. They are used only as visual reference and prior evidence.

### 2026-12-08 — DESIGN / BUILD / TEST — Separate title scenery and ground the larger player
- Model used: gpt-6.2-sol
- Reasoning effort (low / medium / high): [FILL IN]
- Why this model and effort for this task: [FILL IN]
- Prompt / approach (1–3 lines): Paint the sun over the clouds, clip the bird route clear of the sun and HUD, and enlarge the sprite while anchoring its boots to the brick seam.
- Outcome (what changed, link to commit/PR): Included in `fix(title): separate bird flights and ground the larger player`. Lint, 56 tests and build passed. Browser measurements at six desktop, portrait and landscape sizes confirmed bird clearance and boot alignment.
- What I'd do differently: Measure the grass-to-brick seam first to distinguish it from the top of the full ground layer.

### 2026-12-08 — DESIGN / BUILD / TEST — Separate the sky into viewport lanes
- Model used: [FILL IN]
- Reasoning effort (low / medium / high): [FILL IN]
- Why this model and effort for this task: [FILL IN]
- Prompt / approach (1–3 lines): Use fixed vertical bounds for the HUD, sun, birds and clouds. Redraw the wing frames and add safe-area padding to the HUD.
- Outcome (what changed, link to commit/PR): Included in `fix(title): separate sky lanes and inset the HUD`. Browser checks at 1280×800, 375×812 and 480×280 confirmed disjoint scenery bounds and a 16px badge inset without a device cutout. The lane regression test supplements existing animation-toggle and reduced-motion tests.
- What I'd do differently: Check the full painted flight and cloud regions before treating an element's initial position as proof of separation.

Verification passed with `npm run lint`, `npm run test` (57 tests) and `npm run build`.

### 2026-12-08 — DESIGN / BUILD / TEST — Match the Stitch title composition
- Model used: [FILL IN]
- Reasoning effort (low / medium / high): [FILL IN]
- Why this model and effort for this task: [FILL IN]
- Prompt / approach (1–3 lines): Build the orange banner, separate start panel, placeholder HUD badges and three ground blocks. Raise the bottom of the bird lane and fit the foreground to portrait and short landscape screens.
- Outcome (what changed, link to commit/PR): Included in `feat(title): match the Stitch banner and start panel`. Lint, all 57 tests and build passed. Browser checks at 1440×900, 375×812, 280×480 and 480×280 confirmed no page overflow, at least 8px of bird clearance and exact alignment between the ground blocks and player boots.
- What I'd do differently: Start the layout checks with the shortest landscape size to catch copy wrapping before refining the desktop composition.
