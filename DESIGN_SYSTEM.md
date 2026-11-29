# Design System

## Reference analysis

The six supplied images and the navigation clip were inspected directly.

- **Calendar (A):** large date numerals, compact color-coded day cards, dense but readable event chips.
- **Editorial reading (B):** warm neutral paper, strong display typography, geometric circles, layered dark reading cards.
- **Retro clock (C):** near-black screen, segmented pale-green numerals, scrollable time picker, restrained controls.
- **Circular timer (D):** single dark card, large countdown, cyan progress ring, clear pause/stop controls, duration presets.
- **Journal (E):** friendly warm surfaces, reflection cards, simple emotion bars, rounded cards without visual noise.
- **Reminder timeline (F):** vertical time rail, current-time marker, collapsible empty periods, task completion dots, calm greens.
- **Animation clip:** white bottom bar with five icons. The active selection is a circular disc with a colored ring sitting on the bar's top edge. On selection change the disc submerges into the surface; the boundary morphs into a traveling wave/hump, then rises into a circular notch at the destination. Inactive icons stay fixed. Total travel is roughly 0.5–0.6 s with slight overshoot.

## Original identity

StudentOS ONE is not a collage of those references. It uses the brief's violet/dark identity as the canonical palette, while borrowing structural ideas: large editorial date typography, color-coded calendar cards, instrument-like focus dial, warm paper surfaces for Notes, and a calm vertical timeline for Planner.

## Tokens

`src/styles/tokens.css` defines all colors, spacing, radii, typography, motion durations, z-index, breakpoints and layout widths for dark and light themes. Accent presets are applied through `src/design/accents.ts` with contrast-safe contrast colors. No one-off arbitrary values are used in feature styles except where geometry requires exact numbers.

## Components

`src/design/primitives.tsx` provides Button, IconButton, Input, Textarea, Select, Field, Checkbox, Switch, Badge, Card, ProgressBar, ProgressRing, Tabs, Modal, Drawer, Tooltip, Skeleton, EmptyState and ErrorState. Each has explicit hover/focus/disabled behavior; focus is always visible. `/design` renders the gallery.

## Motion

- Micro: 120 ms, small: 180 ms, standard: 240 ms, large: 360 ms.
- Liquid navigation: 520 ms spring (stiffness 340, damping 32) with velocity-driven bulge; retargeted on rapid clicks; snaps when `prefers-reduced-motion` is set.
- The path is generated parametrically from bumps on the bar edge; no path-interpolation library is used.
- Page transitions use a short fade/slide. Nothing blocks access to content.

## Accessibility

- `aria-current="page"` on active destinations, labeled controls, visible focus rings, skip link, dialog focus management and Escape handling.
- Reduced motion is honored globally via `data-reduce-motion`.
- The liquid animation is decorative; navigation remains a set of real buttons.
