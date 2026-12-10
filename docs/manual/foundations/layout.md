# Layout

How the site and the editor divide a window: breakpoints, grids, spacing, density, the scaffold, canonical layouts and right-to-left.

## Overview

Material 3 calls the window width classes **breakpoints** and the practice of changing a layout with them **adaptive design**. A screen is built from a scaffold of bars, rails and panes on a grid of columns, margins and gaps. [M3: foundations/layout/layout-overview, breakpoints]

## Specs

**Breakpoints** [M3: layout/breakpoints]. The CMS has these five and no others. A theme never adds one. [Skill `theme`]

| Breakpoint | Starts at | Token | Panes recommended |
| :--- | :--- | :--- | :--- |
| Compact | 0 (everything below medium) | none | 1 |
| Medium | 600 dp | `--mo-ref-breakpoint-medium` | 1 (2 possible) |
| Expanded | 840 dp | `--mo-ref-breakpoint-expanded` | 2 (1 possible) |
| Large | 1200 dp | `--mo-ref-breakpoint-large` | 2 (1 possible) |
| Extra-large | 1600 dp | `--mo-ref-breakpoint-extra-large` | 2 (1 or 3 possible) |

Scripts read the same numbers from `BREAKPOINTS`, `atLeast()` and `breakpointOf()` in `lib/breakpoints.mjs`; a test checks that CSS and script agree. [Code: `lib/breakpoints.mjs`]

**Grid** [M3: layout/grids-spacing/grids; owner, 15 Nov 2026 for the margin and gutter values]

| Token | Compact | Medium | Expanded | Large | Extra-large |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--mo-sys-grid-layout-columns` | 4 | 8 | 8 | 12 | 12 |
| `--mo-sys-grid-margin` | 16 px | 24 px | 24 px | 24 px | 24 px |
| `--mo-sys-grid-gutter` | 16 px | 24 px | 24 px | 24 px | 24 px |

- Card grids: `--mo-comp-grid-columns` is 2 below medium, 3 from medium and 4 from large; `--mo-comp-card-gap` is 8 px. The staggered grid is `mo-staggered-grid` with the spans `mo-staggered-grid__span-full` and `__span-compact`. [`docs/theme-grid.md`]
- Layout classes: `mo-row`, `mo-stack`, `mo-grid`, `mo-grid-2`, `mo-grid-3`, `mo-grid-4` and their relatives. [`docs/theme-layout-classes.md`]
- **Density** scale: 0 (default), −1, −2, −3, in 4 dp steps. It is opt-in and never the default. Target size stays at `--mo-sys-target-size`. Density is not raised in snackbars, dialogs and menus' defaults; a menu follows the scale where a person or theme chooses it, as M3's menus page prints. [M3: layout/grids-spacing/density; `docs/material-deviations.md` DN1 to DN4]

**Scaffold** [M3: layout/scaffold, bars, rails, panes]: place bars and rails first, then panes. A top app bar has a title and one or two actions. A navigation bar has three to five destinations (compact and medium); a rail sits on the leading side from medium. One to three panes; at least one is flexible. Split panes are 50/50.

**Canonical layouts** [M3: layout/canonical-examples/feed, /list-detail, /supporting-pane]: *feed* (cards in columns that adapt), *list-detail* (one pane on compact, a back button only in single-pane detail, a selected state only in two panes), *supporting pane* (below on compact and medium, beside from expanded at a fixed 360 dp; bottom sheet for supporting content on compact).

## Guidelines

1. **Change layout with the five breakpoints and swap components with them:** navigation bar → collapsed rail → expanded rail; full-screen dialog → basic dialog; bottom sheet → menu. [M3: breakpoints, five adaptive questions: reveal, divide, resize, reposition, swap]
2. **Keep text between 40 and 60 characters per line** in running text. [M3: breakpoints]
3. **Group by space.** Related things sit close, unrelated apart; use rhythm, similarity, proximity and continuity. Use negative space to separate. [M3: grids-spacing/spacing]
4. **A part adapts to its own width** with container queries, not to the viewport; use dynamic viewport units (`dvh`, `dvw`) and `aspect-ratio` on media to reserve space. [MWG `responsive-design`, `css-layout`, `size-aware-styling`]
5. **Use logical properties** (`margin-inline-start`, `inset-inline-end`, `text-align: start`) for everything that should flip in right-to-left; use physical properties only where it must not flip. [MWG `css`; spec `2026-12-05-1-0-contract-settlement-design`, 3.4]
6. **Right-to-left** (4.1) mirrors layout, text alignment, leading and trailing icons, the rail's edge and swipe gestures. It does not mirror media controls, clocks, or an e-mail address. `dir="ltr"` stays on `<html>` until right-to-left is built. [M3: layout/bidirectionality-rtl; spec `2026-12-05-1-0-contract-settlement-design`, 3.4]
7. **The editor uses the site's canonical layouts:** list-detail for Files (a subpage below 600 dp); settings are a side sheet beside the page from 600 dp and a page below 600 dp. [Owner, 15 Nov 2026; `docs/material-deviations.md` B2, B3]
8. **A layout owns its own breakpoints in tokens,** never a number copied into a rule. A theme sets the grid tokens, not new breakpoints. [Skill `theme`]

## Accessibility

No WCAG rule until the base theme. See [accessibility](accessibility.md).

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/layout/layout-overview, /breakpoints, /grids-spacing/grids, /spacing, /density, /scaffold, /bars, /rails, /panes, /canonical-examples (feed, list-detail, supporting-pane), /bidirectionality-rtl · MWG: `css-layout`, `responsive-design`, `size-aware-styling`, `css` · Every site: every site and theme has the same five breakpoints and grid tokens; a theme sets the token values.
