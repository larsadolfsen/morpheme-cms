# Spacing

Padding, gaps and margins, on one 8 dp scale that adapts to density and window size.

## Overview

- Spacing is measured on an 8 dp scale: `space100` is 8 dp. Material prints only the most recommended values; the scale may be extended [M3: styles/spacing].
- Padding is space inside an element, a gap is space between elements, a margin is space outside an element. Each is vertical, horizontal, top, bottom, leading or trailing [M3: styles/spacing].
- Spacing adapts to component size, layout and form factor [M3: styles/spacing].

## Specs

| Token | Value |
| :--- | :--- |
| `--mo-ref-space-0`, `-25`, `-50`, `-75`, `-100` … `-900` | 0, 2, 4, 6, 8 … 72 px: the number is a percentage of 8 px (`-100` is 8 px, `-300` is 24 px). |
| `--mo-sys-grid-gutter` | The layout grid's gutter: 16 px on compact, 24 px from medium (owner, 15 Nov 2026; `docs/theme-grid.md`). |
| `--mo-sys-grid-margin` | The page margin, on the same steps: 16 and 24 px. |
| `--mo-sys-grid-layout-columns` | M3's layout grid: 4 columns on compact, 8 on medium and expanded, 12 on large and extra large. |
| `--mo-sys-density`, `-density-base`, `-density-user`, `-density-step` | Density, 0 down to −3, 4 px a step. |
| `--mo-ref-breakpoint-medium`, `-expanded`, `-large`, `-extra-large` | 600, 840, 1200 and 1600 dp, as plain lengths. |

Files: `theme/styles/tokens/base/ref.css`, `theme/styles/tokens/base/sys.css`, `lib/breakpoints.mjs`. The grid classes are in `docs/theme-grid.md` and `docs/theme-layout-classes.md`.

## Guidelines

1. **Spacing is a token.** A part reads `--mo-ref-space-*` or its own `--mo-comp-<part>-…` token, never a bare length (owner, 4 Dec 2026, token pattern).
2. **Window size classes are M3's five:** compact (under 600), medium (600), expanded (840), large (1200), extra large (1600) [M3: foundations/layout/breakpoints]. A `@media` cannot read a custom property, so the table lives in `--mo-ref-breakpoint-*` and `lib/breakpoints.mjs` (`atLeast()`). A theme writes no breakpoints of its own (skill `theme`).
3. **Density scales a part's size.** A part writes its size as `calc(<default> + var(--mo-sys-density) * var(--mo-sys-density-step))`. A theme sets its own base with `--mo-sys-density-base`; only the editor sets the person's `--mo-sys-density-user` (through `data-density` on `<html>`), so a site's visitor has 0 [M3: foundations/layout/grids-spacing/density].
4. **Logical properties.** Spacing, position and alignment use logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`), never `left` and `right`. `<html>` carries `dir`. (Owner, 1.0 contract settlement, 5 Dec 2026, section 3.4.)
5. **Layout surfaces stay the same across breakpoints.** The surface role of a layout region does not change with window size [M3: styles/color/roles].

## Accessibility

No rule until the base theme (CLAUDE.md).

Checked: 9 Dec 2026 · M3: styles/spacing, foundations/layout/breakpoints, foundations/layout/grids-spacing/density · MWG: none · Every site: a site's spacing follows its theme's spacing, density and grid tokens; a theme sets values, not breakpoints.
