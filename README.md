# CareerQuest (working title)

A retro pixel-art browser game in development for learning Web Development through workplace missions and career promotions.

Status: title, difficulty selection, and run resume are wired up. The map, mission and level-up screens are placeholders.

- [Scope, architecture, proposed schema and build milestones](docs/decisions.md)
- [Repository instructions](AGENTS.md)
- [Understand evidence](docs/evidence/01-understand.md)
- [Plan evidence](docs/evidence/02-plan.md)
- [Scaffold evidence](docs/evidence/03-scaffold.md)

The planning baseline is React, Vite, strict TypeScript, React context/useReducer, plain CSS, Motion for React, Vitest and React Testing Library, deployed on Vercel.

Use Node 22.14+ (Node 22 LTS) or a newer supported LTS release and npm:

```sh
npm ci
npm run dev
npm run lint
npm run test
npm run build
npm run preview
```

`lint` includes ESLint and TypeScript checking. `test` runs Vitest once; `test:watch` is available for development. Vite writes the production bundle to dist/. The pixel font is self-hosted through Fontsource; no remote font request is needed.

The engine provides three Intern missions and pure placement, hint, scoring and promotion rules. The topic loader discovers JSON files and reports invalid content by filename and field. The Intern-only draft supports Beginner placement. See [engine evidence](docs/evidence/06-engine.md).

The title fits in one viewport. **Press Start** opens difficulty selection, and **Continue** returns to the map when a run is available. Progress is saved in this browser when storage is available. See [state and persistence evidence](docs/evidence/07-state.md).

Open the **Display settings** gear icon beside the sound toggle to change **Animated background**. The dialog supports Tab wrapping, Escape and focus return. The animation choice is remembered locally and also controls the player idle. System reduced motion always shows a still scene, and hidden tabs pause motion. Sound defaults off. The HUD toggle holds a session preference for upcoming sound effects.

Reuse the scene at the app/screen root:

```tsx
<GameBackground variant="full" theme="day" animated={animatedBackground} />
```

Use `full` for title/map/level-up and `calm` for missions/difficulty (fewer clouds, no birds). Themes are `day`, `afternoon`, `sunset` and `night`; future rank logic supplies the theme. Place screen content above the fixed backdrop (`position: relative; z-index: 1`) and keep text on opaque panels.
