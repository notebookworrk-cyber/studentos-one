# Testing

## Commands

```powershell
npm run typecheck
npm test
npm run check       # typecheck + tests + production build
npm run build
npm run preview
```

## Automated coverage

- `tests/timer.test.ts` — wall-clock countdown, pause/resume, completed vs interrupted sessions, mode durations, progress.
- `tests/date.test.ts` — date keys, month/year boundaries, Monday week start, countdown formatting.
- `tests/liquid-nav.test.ts` — path generation for horizontal/vertical orientations, multiple traveling bumps, no NaN/Infinity.
- `tests/persistence.test.ts` — one-time bootstrap, task persistence across reopen, widget layout persistence.
- `tests/legacy.test.ts` — backup preview without writes, validated transactional import, rejection of invalid files.

Latest run: **5 files, 21 tests passed**. `npm run check` completed successfully including the production PWA build.

## Browser verification performed

Using the in-app browser against `npm run dev`:

- Home renders real empty states with no console errors; quick capture created a task that survived a full reload.
- Notes: created from a template, typed rich text, autosaved, and verified in IndexedDB after reload.
- Study: created a subject, chapter and topic; topic status control rendered.
- Focus: started a timer, refreshed mid-session, confirmed the countdown continued from the wall clock, stopped it and confirmed exactly one `abandoned` session record.
- Planner: created a calendar event and confirmed it was stored.
- Progress: rendered analytics from actual records with no console errors.
- Settings: theme changed to light and survived reload; accent change applied to computed custom properties.
- Command palette opened with `Ctrl+K`; mobile and forced-desktop layouts showed no horizontal overflow.

## Known verification gaps

- No real mobile-device run yet; verification used an 800 px browser viewport and a forced desktop layout.
- No offline reload test after a service-worker update yet.
- No AI provider test because no provider is configured by design.
- No accessibility audit tool run yet; manual keyboard and ARIA checks only.
