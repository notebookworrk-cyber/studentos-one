# StudentOS ONE

**Plan better. Learn smarter. Remember more. Focus deeper. Grow every day.**

A local-first personal operating system for student life. StudentOS ONE is a fresh build in `D:\student os one`, independent of the older Electron StudentOS 3.5.0 at `C:\Users\hp\studentos`. That older project is untouched and remains runnable.

## Stack

- Vite 7, React 19, TypeScript (strict)
- React Router 7 (hash routing), Zustand for UI state
- Dexie 4 (IndexedDB) with Zod validation at every repository boundary
- CSS custom properties + CSS Modules-free scoped class files, no Tailwind
- Custom SVG icons, custom SVG charts, custom spring-based liquid navigation
- Vitest + Testing Library + fake-indexeddb; PWA via `vite-plugin-pwa`

## Run

```powershell
cd 'D:\student os one'
npm install
npm run dev        # http://localhost:5173
```

```powershell
npm run check      # typecheck + tests + production build
npm run typecheck
npm test
npm run build
npm run preview
```

All data lives in the browser's IndexedDB database `studentos-one`. No account, server, or paid API is required. The app works fully offline after first load.

## Modules

| Module | What works today |
|---|---|
| Home | Real greeting/date, today's plan, task completion, focus/deadline summaries, next task, upcoming tasks, recent notes, persisted widget hide/reorder |
| Study | Subjects → chapters → topics with statuses and progress |
| Notes | Rich-text contenteditable editor with formatting toolbar, templates, folders, search, pinning, archive, trash, debounced autosave |
| Focus | Timestamp-anchored timer (Pomodoro, deep work, breaks, custom), pause/resume/stop/finish/skip, session history, subject linking |
| Planner | Day timeline with empty-period toggles, week cards, month grid, agenda, weekly timetable, task/event/timetable creation |
| AI Hub | Conversations and message history, explicit-context messaging; honest "no provider configured" state — no fabricated answers |
| Progress | Stats and charts derived from recorded sessions, tasks, topics and reviews; deterministic insights |
| Settings | Profile, theme, accent, motion, compactness, notification preference, focus configuration, full export, validated legacy import |
| Global | Liquid navigation (desktop rail + mobile dock), command palette, quick capture, keyboard shortcuts, toasts, light/dark themes |

## Documentation

- `ARCHITECTURE.md` — layers, boundaries, extension points
- `DESIGN_SYSTEM.md` — tokens, components, motion, reference analysis
- `DATABASE_SCHEMA.md` — IndexedDB tables and indexes
- `TESTING.md` — test commands and verification evidence
- `FEATURE_STATUS.md` — honest implementation state and next task
