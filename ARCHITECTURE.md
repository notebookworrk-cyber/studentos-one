# Architecture

## Boundaries

```text
src/
  app/          shell, router, navigation, command palette, quick capture
  design/       tokens, primitives, icons, accents, DesignLab
  data/         Dexie schema, repositories, bootstrap, legacy importer, widget prefs
  domain/       (reserved for pure scheduling/SRS logic)
  features/     home, study, notes, focus, planner, ai, progress, settings
  lib/          id, date helpers
  state/        Zustand stores for UI, toasts, profile
  styles/       global tokens, base, utilities
```

- **Presentation** lives in `features/` and `app/`. Pages read live Dexie queries through `dexie-react-hooks` and write through repositories or direct table calls for simple records.
- **Data access** is centralized in `data/`. `schemas.ts` holds Zod schemas and inferred domain types; `db.ts` defines the Dexie schema; `repositories.ts` validates reads and writes.
- **External integrations** are isolated. `features/ai/provider.ts` defines an `AIProvider` interface. The default `NoProvider` reports honestly that no provider is configured; secrets are never placed in browser code.
- **Shared infrastructure** (theme, accent, reduced motion, toasts) lives in `design/` and `state/`.

## Routing

HashRouter is used so the same build works in a browser, static hosting and a future Electron shell without a server rewrite. Routes are lazy-loaded and wrapped in an error boundary. `/design` is a development-only component gallery.

## Data flow

1. `AppShell` bootstraps the local profile and preferences from Dexie once.
2. Preference changes write to Dexie and update the Zustand UI store.
3. Feature pages use `useLiveQuery` so any write is reflected everywhere automatically.
4. Legacy StudentOS backups are previewed before import and written inside one Dexie transaction with new IDs.

## Extension points

- `src/domain/` is reserved for pure scheduling, spaced-repetition and analytics logic.
- `AIProvider` can be replaced with a local-proxy implementation without touching UI code.
- The repository layer can be extended with sync/queue logic without changing pages.
- New modules only need a route, a nav item and a feature folder.
