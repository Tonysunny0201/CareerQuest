# CareerQuest (working title)

A retro pixel-art browser game in development for learning Web Development through workplace missions and career promotions.

Status: foundation scaffold. Gameplay, mission renderers, persistence and deployment are later milestones; the title screen is a placeholder.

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

Topic content is validated with Zod. The example mission lives in src/data/fixtures/ until a complete four-rank topic is ready. Saves will use a simple versioned localStorage adapter with try/catch and a Start new run fallback; Zod is reserved for content.

The title now uses an original pixel-art parallax background inspired by the Stitch references in docs/design/. Open **Display settings → Animated background** to switch it off; the choice is remembered locally. System reduced motion always shows a still scene, and hidden tabs pause motion.

Reuse the scene at the app/screen root:

```tsx
<GameBackground variant="full" theme="day" animated={animatedBackground} />
```

Use `full` for title/map/level-up and `calm` for missions/difficulty (fewer clouds, no birds). Themes are `day`, `afternoon`, `sunset` and `night`; future rank logic supplies the theme. Place screen content above the fixed backdrop (`position: relative; z-index: 1`) and keep text on opaque panels.
