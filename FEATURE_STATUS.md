# FEATURE_STATUS.md

Updated: 2026-11-29 — end of implementation session 1.

Project: `D:\student os one` (fresh build). The older StudentOS 3.5.0 at `C:\Users\hp\studentos` was audited only and left untouched.

## Completed and verified

| Item | Status | Evidence |
|---|---|---|
| Repository reconnaissance | DONE | Audited old StudentOS 3.5.0 stack, 15,769 LOC, localStorage-only, no router, uncommitted mastery-engine WIP preserved |
| Reference inspection | DONE | Six supplied WebP images and the 4.2 s / 480×360 / 30 fps animation clip inspected; frames extracted and motion strip analyzed |
| Scaffold + strict TypeScript | DONE | `npm run typecheck` clean |
| Design tokens and themes | DONE | Dark/light palettes, spacing, type, radius, shadow, motion, z-index, breakpoints; accent presets applied at runtime |
| Component primitives | DONE | Buttons, fields, cards, progress, tabs, modal, drawer, tooltip, skeleton, empty/error states; `/design` gallery |
| Liquid navigation | DONE | Parametric SVG surface, spring-driven circle, traveling wave, rapid-click retargeting, reduced-motion snap, vertical and horizontal orientations; 13 distinct path geometries sampled across 14 animation frames |
| Responsive shell | DONE | Desktop sidebar, tablet rail, mobile five-slot dock + More sheet, top bar, skip link, keyboard shortcuts; no horizontal overflow at 800 px or forced desktop layout |
| Command palette + quick capture | DONE | `Ctrl+K` palette opened in browser; quick capture writes real records |
| IndexedDB data layer | DONE | 24 stores, Zod validation, repositories, one-time bootstrap, transaction-safe legacy import |
| Home | DONE | Real data summaries, daily task board, next task, upcoming, recent notes, persisted widget hide/reorder; task survived reload |
| Study | DONE | Subjects → chapters → topics with status and progress; created and verified in browser |
| Notes | DONE | Contenteditable rich text, toolbar, templates, folders, search, pin/archive/trash, debounced autosave; content verified in IndexedDB after reload |
| Focus | DONE | Wall-clock timer, all modes, pause/resume/stop/finish/skip, persisted state, session statuses; refresh mid-session and single-record stop verified |
| Planner | DONE | Day timeline with collapsible gaps, week/month/agenda/timetable views, task/event/timetable creation; event verified in IndexedDB |
| AI Hub | DONE (honest limited) | Conversations and messages persist; `NoProvider` reports no configured provider; no fabricated responses |
| Progress | DONE | Derived stats and charts, deterministic insights; verified in browser |
| Settings | DONE | Profile, theme, accent, motion, compactness, focus settings, export, validated legacy backup import; theme persistence verified |
| Tests | DONE | 5 files / 21 tests passing |
| Build | DONE | Production PWA build succeeds; precache 25 entries |

## Partially implemented

| Item | Current state |
|---|---|
| Rich-text editor | Uses `contentEditable` + `document.execCommand` (deprecated but working). Supports headings, bold, italic, underline, strike, lists, links. No tables, images, math or code blocks yet. |
| Home customization | Hide/reorder works; compact density is wired; no drag-and-drop yet. |
| Focus ambience | No ambient sound. Timer works fully without it. |
| Notifications | Preference stored and bell explains current state; no deadline notification engine yet. |
| Goals / Habits | Schema and Progress card exist; no creation UI or completion tracking. |
| Assignments | Schema exists; Planner tracks tasks and events, not assignments yet. |
| Files | Schema for attachments exists; no upload/viewer UI. |
| AI context selection | Context field exists on messages; no subject/note selector UI. |
| PWA | Service worker generated; offline reload not yet tested. |

## Not started

- Spaced repetition (decks, cards, reviews, FSRS-style scheduling). Schema is present.
- AI provider proxy, streaming, retries, rate limits and specialized tools (Quiz Maker, Notes Assistant, etc.).
- Habit/goal creation and history.
- Assignment workflow and file library.
- Smart scheduling recommendations and rules engine.
- Real notification scheduling.
- Onboarding flow beyond the default local profile.
- Multi-user auth, server-side authorization and sync.
- Electron shell (web/PWA first by decision).
- Full WCAG audit, Lighthouse run, offline reload test, device testing.

## Known problems / risks

1. Browser viewport available for verification was 800 px; desktop layout was verified by forcing CSS, not at a true 1440 px viewport.
2. A note title created through automation was appended to the default "Untitled note" text; manual editing works, but the default title should be empty or auto-selected.
3. `document.execCommand` is deprecated; a ProseMirror/TipTap editor should replace it before advanced formatting is added.
4. The vertical liquid nav adapts the horizontal clip by swapping axes; it is a reasoned adaptation, not a frame-matched copy.
5. Test data (one task, note, subject, chapter, topic, event and an abandoned session) exists only in the dev browser's IndexedDB, not in the repository.
6. `npm install` warned that esbuild's postinstall was not approved; build and dev server both work, but this should be reviewed with `npm approve-scripts --allow-scripts-pending`.
7. No user data was destroyed. The old StudentOS project and its uncommitted changes remain intact.

## Exact next implementation task

**Add the spaced-repetition module (Milestone 07):** implement deck/flashcard CRUD, a review session, a documented scheduling algorithm (starting with a simple SM-2-style interval table wired to the existing `reviews` store), due-card queue in Home, and unit tests for scheduling math. Use `src/domain/` for pure scheduling functions and keep all writes in the repository layer. After that, wire Goals/Habits creation and assignment tracking into Planner and Progress.

## Commands to resume

```powershell
cd 'D:\student os one'
npm run dev
npm run check
```
