# DESIGN / BUILD evidence

## Design (Google Stitch — done by me, not Codex)

### 2026-12-08 — DESIGN — UI mockups in Google Stitch
- Tool used: Google Stitch (AI UI design tool). Not a Codex step.
- Why this tool for this task: I used it to get quick visual references for a retro 8-bit look (title, difficulty select, level map, mission screen desktop/mobile, level-up) before asking Codex to build anything, so the build prompts had a clear target.
- Prompt / approach (1–3 lines): Wrote a detailed style prompt (limited palette, pixel font, original characters, desktop and mobile mission screen). After the first result I gave feedback that the background felt empty and asked for banded sky, hills, clouds and birds. Chose the best screens and saved them in docs/design/.
- Outcome: 5 screen mockups plus a mobile mission screen, used as the visual reference for the Codex build below. Stitch only produces still images, so all animation was specified in the Codex prompt.
- What I'd do differently: My first prompt gave a flat, empty sky, so I had to ask for a  second round to get clouds, hills and birds. Next time I'll describe the background in detail in the first prompt. I'd also ask Stitch for a mobile version of every screen, not only the mission screen, so I catch layout problems earlier.

## Build (Codex)

### 2026-12-08 — DESIGN / BUILD — Original animated pixel scenery
- Model used: GPT-6.1 Sol
- Reasoning effort (low / medium / high): medium
- Why this model and effort for this task: I chose GPT-6.1 Sol with MEDIUM reasoning effort. This was a focused UI task: turn he Stitch mockups into one reusable background component, plus animation, accessibility and tests. It is more involved than boilerplate, but it does not need deep architecture thinking. Codex could not report its own model or effort, so these values come from my own settings.
- Prompt / approach (1–3 lines): Gave Codex AGENTS.md, docs/decisions.md and the Stitch
  mockups from docs/design/. Asked for a reusable GameBackground with parallax layers,
  full/calm variants, four time-of-day themes, reduced-motion support, a saved display
  toggle and tests.
- Outcome (what changed, link to commit/PR): Reusable GameBackground, motion hook, title
  screen integration and a saved display setting. Commits: `104cf64` (scene/palettes),
  `547c4d4` (integration/settings), `8bfac5e` (tests), [ADD the 4th commit from
  `git log --oneline`]. Lint, 53 tests and build passed. No dependencies added. Not yet
  deployed.
- What I'd do differently: Review the dark content panels together with the landscape
  from the start. They currently cover most of the scene, and the foreground contrast
  must stay independent of the time-of-day palette. Next step: simplify the title screen
  so the animated background is more visible.

## Browser verification

- Existing `npm run dev` server at http://localhost:5173/ served the updated title via
  Vite hot reload.
- Inspected 1280×800 desktop and 375×812 mobile layouts. Content width equaled client
  width at both sizes (1265/1265 and 360/360 excluding scrollbars); no horizontal overflow.
- Observed outlined stepped clouds, square sun, slow hills, two flocks at different
  heights and brick ground. Computed CSS confirmed 150/85-second cloud loops,
  320/200-second hill loops, 42/59-second flights and 0.72-second `steps(4)` wings. The
  full scene has 71 descendants.
- Opened Display settings, toggled Animated background with Space and verified every
  animated element computed `animation-name: none`. Reload retained the disabled choice.
  Restored the checkbox to enabled afterwards and reset the viewport override.
- Muted hero paragraph contrast measured 10.848:1 against its opaque panel; foreground
  panel/text colors are independent of scene theme.
- Browser console returned no errors or warnings. Visibility and reduced-motion
  transitions are covered by deterministic component tests; no OS accessibility settings
  were changed for this check.

## Lint

`npm run lint`: first attempt found `no-unexpected-multiline` in a parameterized
persistence test. Corrected the call formatting. Final run exited 0: ESLint with zero
warnings and strict TypeScript checking passed.

## Tests

`npm run test`: final run exited 0, **4 files / 53 tests passed** (26.66s reported),
including eight variant/theme cases, reduced-motion enable/disable changes, the static
override, hidden-tab pause/resume, listener cleanup, fewer clouds/no birds in calm mode,
saved-setting remount and invalid/blocked storage.

## Build

`npm run build`: final run exited 0, 480 modules built in 1.12s. Output: 8.37 kB CSS
(2.46 kB gzip), 227.17 kB JS (71.38 kB gzip), plus the existing local fonts. No build
warnings.

`git diff --check`: passed. The docs/design/ mockups were used as references and left
untouched. [After committing them, change this line to say the mockups are committed.]