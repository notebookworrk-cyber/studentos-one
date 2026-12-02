# StudentOS ONE

**Plan better. Learn smarter. Remember more. Focus deeper. Grow every day.**

A local-first personal operating system for student life. StudentOS ONE is a fresh build independent of the older Electron StudentOS 3.5.0; the older project remains runnable and untouched.

> **Status:** active prototype. 21 tests pass. AI Hub deliberately shows an honest "no provider configured" state rather than invented answers.

## Stack

- Vite 7, React 19, TypeScript (strict)
- React Router 7 with hash routing, Zustand for UI state
- Dexie 4 (IndexedDB) with Zod validation at every repository boundary
- CSS custom properties, custom SVG icons and charts, spring-based liquid navigation
- Vitest + Testing Library + fake-indexeddb; PWA via `vite-plugin-pwa`

## Run

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run check      # typecheck + tests + production build
npm run typecheck
npm test
npm run build
npm run preview
```

All data lives in the browser's IndexedDB database `studentos-one`. No account, server or paid API is required; the app works offline after first load.

## Modules

| Module | What works today |
|---|---|
| Home | Real greeting/date, today's plan, task completion, focus and deadline summaries, persisted widget order |
| Study | Subjects → chapters → topics with statuses and progress |
| Notes | Rich-text editor, templates, folders, search, pinning, archive, trash, debounced autosave |
| Focus | Timestamp-anchored Pomodoro/deep-work/break timer, pause/resume/stop, session history, subject links |
| Planner | Day timeline, week cards, month grid, agenda, timetable, task/event creation |
| AI Hub | Conversations and explicit-context messaging; honest no-provider state |
| Progress | Charts derived from recorded sessions, tasks, topics and reviews |
| Settings | Profile, theme, accent, motion, focus configuration, validated export/import |
| Global | Liquid navigation, command palette, quick capture, keyboard shortcuts, toasts, light/dark themes |

## Architecture

```mermaid
flowchart LR
  UI[React screens] --> S[Zustand UI state]
  UI --> R[Repositories + Zod validation]
  R --> DB[(Dexie / IndexedDB)]
  UI --> X[Deterministic insights]
  X --> DB
```

Documentation: `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `DATABASE_SCHEMA.md`, `TESTING.md`, `FEATURE_STATUS.md`.

## Known limitations

- AI Hub has no provider by design; it does not generate answers without configuration.
- Browser-only storage: clearing site data removes local records unless exported.
- No sync or multi-device support.
- Some modules are early prototypes; `FEATURE_STATUS.md` is the authoritative list.

## Roadmap

1. Provider-configured AI with explicit consent and source display.
2. Encrypted export/import.
3. Accessibility audit and keyboard-only pass.
4. Reconcile scope with the other StudentOS variants.

## Licence

MIT. See `LICENSE`.
