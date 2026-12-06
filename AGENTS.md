# AGENTS.md — CareerQuest (working title)

> Instructions for Codex (and any AI agent) working in this repo.
> Keep this file short and current. If a rule here is wrong, fix it here first, then continue.

## 1. Project in one paragraph

CareerQuest is a browser-based, retro 8-bit (Mario-style) game that teaches a tech skill by
simulating a career. The player starts as an **Intern**, picks a starting difficulty
(**Beginner / Intermediate / Advanced**), and gets promoted through levels by completing
missions that look like real workplace tasks. A hint system called the **SOP Mentor** walks
the player through a task step by step when they are stuck.

- v1 scope: **one topic (Web Development)**, 4 levels, built so new topics can be added as data.
- No login. Progress is saved in the browser (localStorage).
- Solo project for the "Build with Codex" challenge. Submission needs: public repo with commit
  history + this file, a Codex Evidence Pack, and a live URL.

## 2. Tech stack (planning baseline — see docs/decisions.md)

- React + Vite + TypeScript
- Motion for React (`motion/react`) for sprite movement and transitions; respect reduced motion
- Pixel-art UI built with plain CSS (pixel font such as "Press Start 2P", chunky borders,
  limited colour palette). No heavy UI kit.
- Sound: small 8-bit sound effects, **muted by default**, with a mute/unmute toggle
- Data: JSON files in `src/data/topics/` (one file per topic)
- State: React context + useReducer; pure game rules and versioned localStorage persistence
- Tests: Vitest + React Testing Library
- Deploy: Vercel (deploy from day 1, keep the live URL working at all times)

## 3. Commands

```bash
npm install        # install
npm run dev        # local dev server
npm run build      # production build (must pass before every merge)
npm run test       # run tests
npm run lint       # lint + type check
```

Before saying a task is done, run `npm run lint`, `npm run test` and `npm run build`.

## 4. Folder structure

```
src/
  components/      # reusable UI (pixel buttons, dialog boxes, HUD)
  game/            # game logic: level engine, scoring, promotion rules
  state/           # React provider/reducer wiring
  styles/          # palette, global and pixel UI styles
  screens/         # Title, TopicSelect, LevelMap, Mission, Result
  data/topics/     # topic content as JSON (see section 6)
  assets/          # sprites, sounds, fonts
  hooks/ utils/
docs/
  evidence/        # Codex Evidence Pack entries (see section 8)
  decisions.md     # short log of key decisions and why
AGENTS.md
README.md
```

## 5. Design rules (retro look)

- Overall feel: classic side-scrolling platformer. A level map where a pixel character
  walks between mission nodes (like a world map), blocks/coins/flag for progress.
- Pixel art only. Use `image-rendering: pixelated`. No smooth gradients or blurred shadows.
- Limited palette defined once in `src/styles/palette.css`; do not hard-code colours elsewhere.
- Modern touches allowed in small doses: smooth Framer Motion transitions, responsive
  layout, accessible focus states, optional CRT/scanline effect that can be turned off.
- Must work on mobile and desktop. Touch controls for anything that needs keys.
- Accessibility: keyboard navigable, visible focus, sufficient contrast, sound never required.

## 6. Content rules (topics, levels, missions)

- Topics are data, not code. Adding a topic = adding one JSON file that follows the schema in
  `src/data/schema.ts`. Do not hard-code topic content in components.
- Structure: topic → career levels (e.g. Intern, Junior, Mid, Senior) → missions → steps.
- Each mission is a realistic work task (a client bug report, a code review, a broken deploy)
  with: a story/ticket text, a task type, the correct answer or check, an SOP Mentor hint
  chain (step-by-step, revealing a little more each time), and XP value.
- v1: 12 missions (3 per level). Types: multiple-choice scenario, guided fix-the-code
  (choose a replacement for one marked slot), and ordering with move buttons.
  Free-form code execution, drag/drop and a mini-terminal are deferred.
- The three starting difficulties change which level the player starts at and how many hints
  are free. Keep this logic in `src/game/`, not scattered in UI code.
- Content must be accurate. If unsure about a technical fact, mark it with `TODO: verify`
  instead of guessing.

## 7. Code conventions

- TypeScript strict mode. No `any` unless commented with a reason.
- Small functions, small components. Game logic must be pure and testable (no UI inside it).
- Name things clearly; comments explain *why*, not *what*.
- Write or update a test for every change to game logic (scoring, promotion, hint chain,
  progress saving).
- Never commit secrets or API keys. Use `.env` locally and Vercel environment variables.
- Do not add a new dependency without a one-line reason in `docs/decisions.md`.

## 8. How Codex should work in this repo (and how we collect evidence)

The challenge is judged on the whole lifecycle, not just coding. For each task, state which
lifecycle stage it belongs to and work accordingly.

Workshop lifecycle names/order are unverified: material is not in this repo.
Working labels only: **Understand → Plan → Design → Build → Test → Review → Deploy → Automate**.
Replace these with the official eight stages when workshop material is supplied; do not
present this working sequence as confirmed challenge guidance.

For every meaningful Codex session, add a short entry to `docs/evidence/` (one file per
stage, appended over time) using this template:

```
### <date> — <stage> — <short task title>
- Model used:
- Reasoning effort (low / medium / high):
- Why this model and effort for this task:
- Prompt / approach (1–3 lines):
- Outcome (what changed, link to commit/PR):
- What I'd do differently:
```

Model and effort guidance (adjust after experimenting, and record the reasoning):
- Quick edits, renames, boilerplate → fast/smaller model, low effort
- Normal feature work → default model, medium effort
- Architecture, tricky bugs, test design, content-schema design → strongest model, high effort

## 9. Git and workflow rules

- Small, frequent commits with meaningful messages (e.g. `feat(map): animate player between nodes`).
  Use prefixes: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`.
- Work on short-lived branches or directly on `main` in small steps, but never leave `main`
  broken. `npm run build` must pass.
- Update `README.md` and `docs/decisions.md` when behaviour or decisions change.
- Do not rewrite or squash history. The commit history is part of the submission.

## 10. Definition of done (for any task)

1. It works in the browser (desktop and mobile width).
2. Lint, tests and build pass.
3. Relevant tests added or updated.
4. Evidence entry added in `docs/evidence/`.
5. Committed with a clear message, and the live deploy still works.

## 11. Out of scope for v1 (do not build unless asked)

- User accounts / login
- Community-submitted exercises
- Real servers or live lab environments (use simulated scenarios)
- More than one fully built topic (other topics may be stubs)

## 12. Known decisions and open questions

- [x] State management: React context + useReducer
- [ ] Final project name
- [x] Mission types: multiple-choice, guided code fix, ordering with move buttons
- [x] AI-generated topics excluded from v1
