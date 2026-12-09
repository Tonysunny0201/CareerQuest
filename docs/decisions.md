# CareerQuest — UNDERSTAND and PLAN

Planning baseline: 2026-12-06, revised before scaffolding at the user's request. Contracts below guide implementation; scaffold status and verification are tracked separately in docs/evidence/03-scaffold.md.

## 1. Problem, users and success (six lines)

1. Beginners often learn isolated web concepts without seeing how those concepts solve workplace problems.
2. CareerQuest turns HTML, CSS, JavaScript and delivery practices into short, realistic Web Development tickets.
3. Primary users are new developers and career changers; returning learners can choose a later starting rank.
4. Players follow an original pixel-art world map through Intern, Junior, Mid and Senior, using an SOP Mentor when stuck.
5. Product success means a learner can finish the selected route, explain the fixes, and resume after a reload on desktop or mobile.
6. Delivery success means 12 reviewed missions, all three task types, accessible controls, passing checks, a working public URL, public commit history and an honest Evidence Pack within four weeks.

## 2. Scope review and risk decisions

Assume roughly 10–15 focused hours per week (40–60 hours total). This is a planning assumption, not confirmed availability; cut polish first if time is tighter.

| Scope or gap | Decision and reason |
| --- | --- |
| Four levels plus three task engines and polished art | Keep four ranks with three missions each. Aim for a 30–45 minute full Beginner route, then measure with users. Content writing/review is a major part of the work. |
| Side-scrolling platformer feel | Build a navigable map with a walking sprite and discrete nodes. Physics, jumping, enemies, collision and a game engine would compete with the learning loop. |
| Fix-the-code can imply a full coding environment | Use a realistic snippet with one marked slot and replacement choices. Show the repaired snippet and explanation. No arbitrary execution, iframe preview, Monaco or equivalence testing in v1. |
| Ordering/drag-and-drop | Ship labeled Move up/Move down buttons with keyboard and touch support. Drag/drop is optional after release. |
| Sound, CRT and elaborate animation | Add a small set of original/licensed, muted-by-default effects in Weeks 2–3 alongside renderer feedback. Include completion coin/block pops, a rank-end flag, a level-up fanfare screen and an animated title. CRT is deferred; no flashing effect. Respect reduced motion. |
| Topics as data | New topics using the existing task types require one JSON file, discovered by a topic loader. New interaction types or capabilities still require code. No topic marketplace or AI generation. |
| Every player starts as Intern vs difficulty starts later | Beginner starts Intern; Intermediate starts Junior; Advanced starts Mid. Explain the placement on selection. Earlier levels are bypassed, not completed, and award no XP; a new run can start at Beginner. |
| Missing scoring, promotion and completion rules | Use completion gates, with XP as feedback rather than a promotion threshold; see rules below. |
| Missing persistence failure behavior | Keep one versioned save. Wrap storage access and JSON parsing in try/catch, check the supported version and minimal required fields, and offer Start new run for corrupt/incompatible saves. No migration framework or Zod save schema. Storage denial keeps the run playable in memory with a saving warning. |
| Missing learning feedback | Every mission has one objective, correct-answer explanation and useful incorrect-answer feedback. Replay the same run without farming XP. |
| Missing content review and asset provenance | Review every solution against primary documentation. Keep source URLs with missions and asset/font licenses in assets/README.md when assets are introduced. Use original characters, sounds and world art inspired by the era. |
| Day-one deploy | Publish a minimal shell during the first implementation session, subject to a Vercel account/project being available. No claim that a live URL exists today. |
| Exact workshop stages missing | Use provisional labels for planning; official names/order and any submission details must be checked against supplied workshop material before evidence is finalized. |

Do not add login, backend services, real labs, extra built topics, branching narratives or a mini-terminal. If behind schedule, remove optional sound and elaborate sprite transitions before reducing content quality or accessibility. Keep a minimum of two missions per rank only as an explicit later scope revision, not a silent change.

## 3. Game rules to implement and test

- Difficulties are placement presets, not three separately authored campaigns. Beginner: start at index 0 with 3 free hints per mission; Intermediate: index 1 with 2; Advanced: index 2 with 1. Free allowance resets for each mission.
- Each mission has 3–5 sequential SOP hints. Reveal the next hint only; never charge twice for a previously revealed hint. All hints remain available even after the free allowance.
- Mission XP is awarded on first correct completion only: `max(ceil(baseXp / 2), baseXp - 10 * max(0, hintsUsed - freeHints))`. Incorrect submissions have no XP penalty. Replay cannot change the saved award. No lives, timer or currency gate.
- Complete missions in authored array order within the current rank. All required missions in that rank must be completed to promote. Promotion grants no extra XP. Completion of Senior ends the route with a career summary.
- Hints reduce only that mission's potential XP; promotion depends on completions, so help cannot make a run unwinnable. Explain the XP effect before revealing a paid hint.
- Levels before a placement start are marked bypassed. Their missions do not earn completion badges. Show earned XP and placement separately; do not imply a shorter Advanced route teaches the entire curriculum.
- Save difficulty, hint reveals, draft answers, awarded completions and preferences after meaningful changes. Derive total XP, current rank and unlocked nodes from validated content and completion records; avoid conflicting copies of these values.
- One active run per browser, plus preferences. A confirmed reset starts a new run; no cross-device sync, cloud recovery or multi-tab merge guarantee in v1. Refresh/resume must work in one tab.

Suggested content progression: Intern = semantic HTML and accessible UI; Junior = CSS layout and small DOM bugs; Mid = JavaScript behavior, data and debugging; Senior = code review, accessibility trade-offs and simulated release decisions. Three missions at each rank, one of each task type. Senior is a narrative rank within a short learning game, not a professional qualification.

## 4. Stack and dependency decisions

| Technology | Reason |
| --- | --- |
| React + React DOM, Vite, TypeScript strict | Small static SPA, typed content contracts and fast local feedback. Use a supported Node LTS and compatible package versions at scaffold time; lock versions in package-lock.json. |
| React context + useReducer | One small run state; keeps transitions centralized without a state-library dependency. Game rules stay pure under game/. |
| Plain CSS and CSS custom properties | Pixel controls, responsive layout and a single palette without a heavy UI kit. Self-host a licensed pixel heading font with a readable body fallback. |
| Motion for React (`motion` package, `motion/react` imports) | Modest map/sprite transitions within React; configure reduced motion. This updates the Framer Motion naming in the original proposal. |
| JSON + Zod | Runtime validation for topic content only; infer content TypeScript types from the schemas to keep one source of truth. |
| localStorage via a persistence adapter | One versioned save; try/catch around load/parse/write, small hand-written shape/version guards and a Start new run fallback. No save migrations or Zod save validation in v1. |
| Vitest, React Testing Library, user-event, jest-dom, jsdom | Pure rule tests plus realistic UI interaction tests in a DOM environment. |
| ESLint, TypeScript compiler and necessary React/TS lint plugins | npm run lint must include linting and type checking; npm run test must run once (vitest run) for CI. |
| Vercel + GitHub Actions | Static hosting with a stable production URL; CI runs npm ci, lint, tests and build. No custom server. |

These are reasons for future dependencies, not packages installed today. Record any additional package's purpose before adding it. Native labeled controls avoid a drag/drop library; a textarea/code display avoids an editor library. Browser Audio handles optional effects without an audio dependency. A screen-state union suffices for v1 navigation; revisit routing only if shareable screen URLs become a requirement.

Scaffold dependency additions: `@vitejs/plugin-react` supplies React JSX/refresh integration; `@types/react`, `@types/react-dom` and `@types/node` type the app and tooling; `@eslint/js`, `typescript-eslint`, `globals`, `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh` support the planned lint configuration. `@fontsource/press-start-2p` supplies a self-hosted OFL pixel font without a runtime font service. Exact installed versions are recorded in package-lock.json.

Primary reference checks used for this plan:

- [React: reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context) supports the chosen state pattern.
- [Vite: getting started](https://vite.dev/guide/) documents the React TypeScript scaffold.
- [Motion: MotionConfig](https://motion.dev/docs/react-motion-config) documents the reduced-motion policy.

## 5. Proposed folder structure

```text
src/
  main.tsx
  App.tsx
  components/          # PixelButton, Dialog, HUD, SOPMentor, task renderers
  screens/             # Title, TopicSelect, DifficultySelect, LevelMap, Mission, Result
  game/                # pure placement, validation, scoring, hints, promotion rules
  state/               # GameProvider and React reducer wiring
  data/
    schema.ts          # content types and runtime validation contract
    loadTopics.ts      # discover JSON files; validate before play
    topics/
      web-development.json
  persistence/         # versioned save, try/catch load and Start new run fallback
  styles/
    palette.css
    global.css
  assets/              # original/licensed sprites, fonts, sounds, README.md
  hooks/               # only reusable hooks actually needed
  utils/               # only shared utilities actually needed
  test/                # test setup; tests otherwise sit beside their subjects
docs/
  decisions.md
  evidence/            # one file per confirmed/provisional lifecycle stage
.github/workflows/     # CI added in implementation
AGENTS.md
README.md
```

Folders are a proposal, not scaffolding created now. Keep JSON narrative, objectives, options, explanations and hint text out of components. Keep pixel coordinates/presentation separate from learning content; derive map layout from mission order.

## 6. TypeScript content contract

Array order defines career, mission, hint and step order. IDs are stable strings, unique within their enclosing scope (mission IDs unique across a topic). References in correct answers must resolve to declared IDs. Tuples express the four-rank v1 product contract while rank names and content remain data.

During authoring, an explicit `status: 'draft'` permits one to three leading levels. The unmarked `Topic` contract below still requires four. The initial Web Development draft has three Intern missions, one of each type. Intermediate and Advanced report unavailable placement until those ranks have content. Clearing the final authored draft level reports content pending. Full career completion requires clearing Senior in a four-rank topic.

```ts
type Difficulty = 'beginner' | 'intermediate' | 'advanced';
type NonEmpty<T> = readonly [T, ...T[]];

interface SourceReference {
  title: string;
  url: string;
}

interface Hint {
  id: string;
  title: string;
  text: string;
}

interface Choice {
  id: string;
  text: string;
  feedback: string; // why this choice helps or fails
}

interface MissionBase {
  id: string;
  title: string;
  objective: string;
  ticket: { from: string; subject: string; body: string };
  baseXp: number;
  hints: NonEmpty<Hint>; // runtime rule: 3–5, progressive disclosure
  explanation: string;
  sources: NonEmpty<SourceReference>;
}

interface ScenarioMission extends MissionBase {
  type: 'multiple-choice';
  prompt: string;
  options: NonEmpty<Choice>;
  correctOptionId: string;
}

interface CodeFixMission extends MissionBase {
  type: 'fix-the-code';
  prompt: string;
  language: 'html' | 'css' | 'javascript';
  codeTemplate: string; // contains exactly one {{fix}} slot
  initialCode: string; // current faulty replacement shown at the slot
  replacements: NonEmpty<Choice>; // Choice.text is literal replacement code
  correctReplacementId: string;
}

interface OrderingMission extends MissionBase {
  type: 'ordering';
  prompt: string;
  steps: NonEmpty<{ id: string; text: string }>;
  initialOrder: NonEmpty<string>;
  correctOrder: NonEmpty<string>;
  incorrectFeedback: string;
}

type Mission = ScenarioMission | CodeFixMission | OrderingMission;

interface CareerLevel {
  id: string;
  title: string;
  summary: string;
  missions: NonEmpty<Mission>; // all required, unlocked in array order
}

interface Topic {
  schemaVersion: 1;
  contentVersion: number;
  id: string;
  title: string;
  description: string;
  levels: readonly [CareerLevel, CareerLevel, CareerLevel, CareerLevel];
}

interface DifficultyPreset {
  startLevelIndex: 0 | 1 | 2;
  freeHintsPerMission: number;
}
type DifficultyRules = Readonly<Record<Difficulty, DifficultyPreset>>;
// DifficultyRules belongs in game/, not in each topic JSON.

type MissionAnswer =
  | { type: 'multiple-choice'; optionId: string }
  | { type: 'fix-the-code'; replacementId: string }
  | { type: 'ordering'; stepIds: readonly string[] };

interface MissionProgress {
  revealedHintIds: readonly string[];
  draftAnswer?: MissionAnswer;
  completion?: { awardedXp: number; completedAt: string };
}

interface SavedRun {
  saveVersion: 1;
  topicId: string;
  contentVersion: number;
  difficulty: Difficulty;
  missionProgress: Readonly<Record<string, MissionProgress>>;
  preferences: { soundEnabled: boolean };
}
```

Topic content validation must reject empty text/IDs, duplicate IDs, invalid references, non-integer/non-positive XP or content versions, fewer than two choices, missing/multiple fix slots, malformed sources, or ordering lists that are not permutations of all step IDs. The initial ordering must differ from the solution. Release content acceptance enforces three missions per level and coverage of all three types; the generic contract permits other mission counts in future topics. Save loading uses only simple version/shape guards; browser saves are convenience data, not tamper-proof credentials.

Parse topic JSON as unknown and validate with Zod before use. Persistence is deliberately simpler: wrap localStorage access and JSON.parse in try/catch, check saveVersion/contentVersion and minimal required fields, then load or offer Start new run. Do not silently overwrite an unreadable save before the player chooses that fallback. No migrations, recovery tooling or Zod save schemas. Show content errors with an actionable message rather than starting a broken run. Render snippets as text; never inject raw HTML or execute user/content JavaScript. Answer keys are intentionally visible in this educational client app.

## 7. Example mission JSON

This is one mission object inside a level's missions array, not a complete topic file. It demonstrates a short SOP chain that moves from identifying the symptom to applying the correction.

```json
{
  "id": "intern-button-type",
  "type": "fix-the-code",
  "title": "Stop the preview from submitting",
  "objective": "Choose the correct button type for an action that must not submit a form.",
  "ticket": {
    "from": "Design team",
    "subject": "Preview button submits the signup form",
    "body": "Our Preview button sits inside the signup form. Its click handler already opens a preview, but clicking it also submits the form. Fix the button markup so Preview only performs its existing click action."
  },
  "baseXp": 100,
  "prompt": "Replace the marked opening tag. Keep a native button so keyboard activation still works.",
  "language": "html",
  "codeTemplate": "<form action=\"/signup\">\n  <input name=\"email\" aria-label=\"Email\" />\n  {{fix}}Preview</button>\n</form>",
  "initialCode": "<button>",
  "replacements": [
    {
      "id": "submit",
      "text": "<button type=\"submit\">",
      "feedback": "This explicitly makes the button submit the form; the unwanted submission remains."
    },
    {
      "id": "button",
      "text": "<button type=\"button\">",
      "feedback": "This button has no default form-submission action and can keep its existing click handler."
    },
    {
      "id": "reset",
      "text": "<button type=\"reset\">",
      "feedback": "This resets form controls, which is a different unwanted side effect."
    }
  ],
  "correctReplacementId": "button",
  "hints": [
    {
      "id": "inspect-context",
      "title": "Inspect the context",
      "text": "The click handler is already working. Look at the form surrounding the button and consider its default behavior."
    },
    {
      "id": "check-type",
      "title": "Check the button type",
      "text": "For this ordinary button inside a form, omitting the type allows form submission. Compare the submit, reset and button values."
    },
    {
      "id": "apply-fix",
      "title": "Apply the correction",
      "text": "Choose type=\"button\" to keep a clickable native button without the default submit or reset action."
    }
  ],
  "explanation": "Use type=\"button\" for this non-submit action. It retains the native button's keyboard behavior while the existing click handler opens the preview.",
  "sources": [
    {
      "title": "HTML Standard: the button element",
      "url": "https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element"
    }
  ]
}
```

## 8. Milestones in build order

The eight working stage labels are **Understand → Plan → Design → Build → Test → Review → Deploy → Automate**. Only UNDERSTAND and PLAN are confirmed by the current request; the remainder and their ordering are provisional until workshop material is available. Stages recur during delivery; the table is build order, not a claim that testing starts at the end.

| # | Week | Stage (working label) | Small task and acceptance gate |
| --- | --- | --- | --- |
| 1 | 1 | Understand | Capture users, problem, constraints and scope risks; retain workshop-stage verification as an explicit open item. |
| 2 | 1 | Plan | Agree the baseline stack, 12-mission budget, difficulty/XP rules and content/save contracts in this document. |
| 3 | 1 | Design | Sketch title, placement, map, ticket, hints and results at mobile/desktop widths; choose palette, original sprite and readable typography. Use the game-feel checklist below; schedule feedback and muted sound in Weeks 2–3. |
| 4 | 1 | Build | Scaffold React/Vite/strict TS, test setup and lint/type-check scripts; record actual dependency versions and reasons. |
| 5 | 1 | Deploy | Deploy the minimal shell to Vercel and record the URL; verify the production page loads. |
| 6 | 1 | Build | Add content schemas, JSON discovery and validation; load the first reviewed Intern mission and test invalid data rejection. |
| 7 | 1 | Build | Implement pure placement, scoring, hint and promotion rules with boundary tests, including no XP farming or hint-induced dead ends. |
| 8 | 2 | Build | Add run state to the scaffold provider plus a versioned save adapter: try/catch load/parse/write and Start new run fallback. Test fresh, resumed, corrupt, incompatible and unavailable-storage states; no Zod save schema. |
| 9 | 2 | Build | Build title/topic/placement selection and the basic map; start or resume a run using accessible controls. |
| 10 | 2 | Build + Review | Build ticket/answer/feedback shell and multiple-choice renderer; immediately write and source-review one multiple-choice mission per rank (four total). Correct/incorrect outcomes work with keyboard and touch. |
| 11 | 2 | Build | Integrate sequential SOP Mentor disclosure and first-completion XP/results; verify reload preserves hint use. |
| 12 | 2–3 | Build + Review | Add guided code-fix renderer and repaired-snippet feedback; immediately write and source-review one code-fix mission per rank (four total, including the example). Add completion pop feedback and muted effects. |
| 13 | 3 | Build + Review | Add ordering renderer with move buttons, focus retention and a position announcement; test exact sequence validation. Immediately write and source-review one ordering mission per rank (four total). Complete a full Intern-to-Junior vertical slice. |
| 14 | 2–4 | Design + Review | Content is continuous: each renderer is finished only when its four rank missions are written and reviewed (tasks 10, 12, 13). In Week 4, revise these 12 missions from playtest findings; do not leave first drafts for a bulk content sprint. Each has an objective, explanation, progressive hints and sources. |
| 15 | 3 | Review | Review all 12 answers and distractors against sources; play every placement route and replace ambiguous tasks. |
| 16 | 2–3 | Build | Finish promotion/ending screens, map walking, animated title, end-of-level flag and level-up fanfare screen; integrate original/licensed, muted-by-default effects alongside renderer work. |
| 17 | 4 | Test | Run the full journey at desktop and mobile widths: keyboard, touch, focus, contrast, reduced motion, audio off, refresh and reset; fix blockers. |
| 18 | 4 | Review | Observe 2–3 target learners if available; record time, confusion and hint use without adding analytics; prioritize content/flow fixes. |
| 19 | 4 | Automate | Add CI for npm ci, lint, non-watch tests and build; document deploy/rollback checks and ensure a clean commit passes. |
| 20 | 4 | Deploy | Verify the public repository and live production URL, finalize README/Evidence Pack with verified lifecycle labels, run release checks and tag the submission. |

Tasks 1–2 are the planning baseline. Scaffolding is now authorized; full game systems remain later milestones. Every meaningful session appends evidence under its stage. Week 4 includes content revisions, fixes and submission rather than first-time content authoring.

### Design milestone: game-feel checklist

- [ ] Coin/block pop when a mission completes (Weeks 2–3).
- [ ] End-of-level flag when a rank is cleared (Weeks 2–3).
- [ ] Level-up fanfare screen with a visible promotion message (Weeks 2–3).
- [x] Animated title screen with a static reduced-motion alternative (background, idle player and coins; mission selection remains a placeholder).
- [ ] Original/licensed sound effects in Weeks 2–3, muted by default with an explicit toggle; all feedback also works silently.

All movement respects reduced motion. These are planned game features, not required for the title placeholder scaffold.

## 9. Open items and verification limits

- CareerQuest remains the working title. Naming does not block the foundation.
- Official workshop lifecycle material and actual weekly availability are not supplied. The plan proceeds with explicit assumptions rather than invented confirmation.
- No package.json, npm scripts, application, Vercel configuration or live URL exists at planning time. Browser acceptance and app checks become executable after scaffolding; no application test pass is claimed here.
- The contract above is proposed documentation. Runtime validation, TypeScript compilation and game tests belong to implementation, not this planning session.

## 10. Planning verification — 2026-12-06

### Lint

`npm run lint` was attempted and exited 1: ENOENT, no package.json. No lint pass is claimed.

### Tests

`npm run test` was attempted and exited 1 for the same missing manifest. No app tests exist yet.

### Build

`npm run build` was attempted and exited 1 for the same missing manifest. No app build or browser/deploy verification is possible at this stage.

### Documentation

`git diff --check` passed. The example JSON parsed successfully; its answer reference and three-hint chain were checked. The button behavior was checked against the linked HTML Standard. Only planning documentation changed; no scaffold or app code was created.

## 11. Scaffold status — 2026-12-06

The earlier planning verification is historical. The foundation now runs with React/React DOM 19.3.1, Vite 8.4.1, TypeScript 6.0.3 (strict), Context/useReducer for screen navigation, plain CSS, Motion 15.0.1, Zod 4.6.7, Vitest 5.1.2, React Testing Library and ESLint 10.16.0. Resolved versions are locked in package-lock.json. ESLint 9 was replaced after npm reported it unsupported.

Implemented: palette.css, self-hosted Press Start 2P, PixelButton, non-modal DialogBox panel, responsive title placeholder, preview navigation, first keyboard interaction test, and content-only mission/level/topic Zod schemas with inferred TypeScript types. The exact example JSON is a fixture under src/data/fixtures/; src/data/topics/ stays empty until a complete reviewed topic is authored. schemas support four ranks and all three task variants; release content coverage is a later gate.

No run persistence is implemented in this scaffold. Its planned behavior remains one versioned save with try/catch and Start new run fallback; Zod is reserved for topic content. Game rules, topic discovery, task renderers, effects/animation and deployment remain later milestones.

Final scaffold checks: lint/type-check passed, 32 tests across 2 files passed, build passed. Desktop/mobile browser checks passed at 1280×800 and 375×812. See [scaffold evidence](evidence/03-scaffold.md) for real commands, failures corrected and commit references.

## 12. Animated scenery — 2026-12-08 — DESIGN / BUILD

- Visual reference: the Stitch title, map, difficulty, mission and level-up images under docs/design/. Use their horizontal blue sky bands, outlined block clouds, square sun, stepped hills, brick ground and opaque dark panels. Mockup text, mission counts and hint values are visual placeholders, not replacements for the game rules in this document.
- GameBackground is a fixed decorative component with `variant: full | calm`, `theme: day | afternoon | sunset | night`, and `animated` (default true). Mount once behind screen content. Rank-to-theme mapping belongs to future game/screen logic, not the art component.
- Back-to-front layers: sky bands, sun/moon, far clouds, far hills, near clouds, near hills, bird flocks, ground. Full has two three-bird flocks; calm removes birds and reduces cloud contours from ten to four across the repeated tiles.
- All artwork is original inline SVG/CSS. Palette values remain in palette.css. Sky bands are solid blocks, with no gradients, blur or external images. Crisp SVG rendering and pixelated image rendering preserve stepped contours.
- Duplicate identical cloud/hill strips and translate them by half the track width for seamless loops. Far/near clouds take 150/85 seconds per loop, hills 320/200 seconds. Flocks traverse the viewport at 42/59 seconds and at different heights. Four-frame SVG wing strips use `steps(4, end)` and transform only; no background-position animation.
- No per-frame JavaScript or new dependencies. CSS keyframes animate transform only. The full scene has 71 descendant elements, including its six four-frame birds. `useBackgroundMotion` subscribes only to visibility and reduced-motion changes and cleans up on unmount. Hidden tabs pause every moving track and wing strip without resetting their timeline.
- Reduced motion takes priority over the setting, disabling all animation and retaining a composed static scene. CSS enables animation only for `prefers-reduced-motion: no-preference`, with a second reduced-motion guard; React also supplies explicit `animation-name: none`. Missing motion APIs default to still scenery.
- Display settings exposes a labeled native checkbox. Its version-1 preference is stored separately under `careerquest:display-settings` using try/catch and minimal shape checks; blocked storage falls back to session-only changes. This does not implement or alter run/progress persistence and does not use Zod.
- Title HUD, hero, footer, settings and preview text use opaque dark surfaces. Measured muted paragraph contrast on the hero is 10.85:1 and remains the same for all scene themes. The scene is aria-hidden, not focusable and ignores pointer input.
- Tests cover all eight variant/theme combinations, reduced-motion changes, the explicit off setting, hidden/visible transitions, listener cleanup, saved settings and storage errors. See [Design/Build evidence](evidence/04-design-build.md) for final check results.

## 13. Title polish — 2026-12-08 — DESIGN / BUILD / TEST

- Replace the earlier stacked title/preview/footer layout with one opaque panel containing the logo, tagline, coins, Press Start and a short status line. Press Start acknowledges activation inside that same panel until mission selection is implemented; it does not create another panel.
- The title shell and screen use `100dvh`, with grid rows for the HUD, a reserved bird lane, the main panel and the ground area. Responsive height rules compact the panel; very short landscape layouts use two columns and a side gutter for the player. Containment is scoped to the title rather than disabling scrolling globally for future screens.
- Hills/brick ground remain fixed to the viewport bottom. Sky bands use explicit `dvh` heights/offsets. Clouds start below the HUD and the sun has its own offset below the badges. Birds are 42×28 pixels (1.75× their previous size), clipped to the reserved sky lane so they cannot cross main-panel text.
- Display settings is a 44px gear button beside a real, muted-by-default sound preference toggle. The sound preference is session-only and is ready for later effects; no sound assets are introduced here.
- Use a small native modal dialog for the saved Animated background setting, with a labeled heading, close control, explicit Tab/Shift+Tab wrapping, Escape cancellation and focus return to its trigger. The page stays one viewport; unusually short dialogs may scroll internally. jsdom uses a minimal open/close adapter; real browser checks cover native modal behavior.
- Add an original glasses/backpack/teal-jacket pixel player. Its boots stay planted; its upper body breathes by roughly one screen pixel. Coins bob ±2px. Both use transform-only CSS, honor the saved animation setting and reduced motion, and pause in hidden tabs through the existing hook. No dependencies added.
- Browser checks at 1280×800, 375×812, 320×568, 667×375, 568×280 and 480×280 found page dimensions equal to viewport dimensions, safe HUD/cloud/sun spacing and a bird lane above the panel. Short landscape uses a separate player gutter. New tests cover the single panel, start acknowledgment, sound preference, modal keyboard/focus behavior and decoration motion gates.
- The mockups under docs/design/ and docs/evidence/04-design-build.md are protected reference/history for this task and remain unchanged. Current evidence is [05-title-polish.md](evidence/05-title-polish.md).

- Follow-up: the sun paints above the cloud strips. The title clips bird flights below the HUD and ends them eight pixels before the sun. The larger player and the ground share a height reference so the planted boots meet the grass-and-brick seam.
- The title now separates scenery vertically. The top 12% is reserved from scenery, the sun starts at 16% height and 14% from the left, birds cross at 24–34%, and cloud strips occupy 40–62%. Clipping enforces the moving layers' bounds even as they loop. The HUD adds 16px padding plus device safe-area insets.
- Final Stitch composition adds an orange title banner with the career path, a dark start panel and placeholder score and top-rank badges. Three decorative blocks beside the player replace the floating title coins. The bird lane ends at 32% of the viewport, with at least 8px clearance above the banner. Short landscape puts the player and blocks in a side gutter.

## 14. Game engine — 2026-12-08 — BUILD

- Vite discovers topic JSON as raw text so the loader can report syntax and Zod errors with a filename and field path. Topic IDs must also be unique across files. If any file fails, the result contains errors for the caller to resolve before presenting the catalog.
- The run engine derives placement, bypassed ranks, the next mission, the current rank and total XP from the authored order and completion records. Completed missions can be replayed without changing their original award or timestamp.
- Hint previews expose the next hint ID and its actual XP cost before revealing the text. Revealing by that ID makes duplicate requests idempotent. The potential award stops decreasing at the XP floor, and replay hints leave previously awarded XP intact.
- Topic loading and run rules are ready for screen integration. At this stage the tests exercise both through the Vite/Vitest toolchain. See [engine evidence](evidence/06-engine.md).

## 15. Run state and persistence — 2026-12-09 — BUILD

- GameProvider holds the active run, screen union and preferences. The reducer delegates progression to the existing engine, and the provider derives rank, XP and playable missions from completion records.
- Save version 1 stores the topic and content versions, difficulty, mission progress and preferences under `careerquest:run`. A reload opens the title and Continue enters the map. A new run can replace the existing run after confirmation. The earlier display-setting key still carries the background preference before a run exists.
- `saveLoadFailed` covers missing, corrupt and incompatible saves. Unreadable data stays in storage until an explicit start or reset. `notSaving` covers blocked reads or failed writes. State updates still work in memory, and the next change retries a failed write.
- The placeholder screens exercise navigation and resume. The two save flags are available to future screens, and mission answer controls are part of the renderer milestone. See [state evidence](evidence/07-state.md).
