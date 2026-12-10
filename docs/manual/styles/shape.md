# Shape

The corner radius of every rectangular surface, from one scale of ten steps.

## Overview

- Material 3 defines every rectangular shape with a corner radius scale of ten steps: none 0 dp, extra small 4, small 8, medium 12, large 16, large increased 20, extra large 28, extra large increased 32, extra extra large 48 and full (fully rounded) [M3: styles/shape/corner-radius-scale].
- A component maps to a step by its roundedness. Changing a step changes every component mapped to it; remapping one component changes only that component [M3: styles/shape/corner-radius-scale].
- A shape is symmetric (one value for all corners) or asymmetric. Asymmetric shapes use the same scale, for closely grouped parts such as menus and split buttons (inner corners) [M3: styles/shape/corner-radius-scale].

## Specs

| Token | M3 step |
| :--- | :--- |
| `--mo-sys-shape-corner-none` | none, 0 dp |
| `--mo-sys-shape-corner-extra-small` | extra small, 4 dp |
| `--mo-sys-shape-corner-small` | small, 8 dp |
| `--mo-sys-shape-corner-medium` | medium, 12 dp |
| `--mo-sys-shape-corner-large` | large, 16 dp |
| `--mo-sys-shape-corner-large-increased` | large increased, 20 dp |
| `--mo-sys-shape-corner-extra-large` | extra large, 28 dp |
| `--mo-sys-shape-corner-extra-large-increased` | extra large increased, 32 dp |
| `--mo-sys-shape-corner-extra-extra-large` | extra extra large, 48 dp |
| `--mo-sys-shape-corner-full` | full |

A part's own corner is `--mo-comp-<part>-…-shape` (or `-radius`), set to one of these steps on `:where(.mo-<part>)` (owner, 4 Dec 2026, token pattern). Files: `theme/styles/tokens/base/ref.css`, `theme/styles/tokens/material/`, `theme/styles/global.css`.

## Guidelines

1. **Always a step, never a number.** A part reads a `--mo-sys-shape-corner-*` token. A theme changes a shape by changing the step's value or the step a part reads, never with a radius of its own [M3: styles/shape/corner-radius-scale].
2. **A theme sets all ten steps.** A site's look in shape comes from the theme that built on Material.
3. **Optical roundness.** Nested rounded objects use radii that differ: outer radius minus padding gives the inner radius (48 dp − 14 dp = 34 dp) [M3: styles/shape/corner-radius-scale].
4. **Large or full corners stay off information-dense parts** such as cards [M3: styles/shape/corner-radius-scale].
5. **Round or cut.** A theme may change the family from rounded to cut, with extra padding so content is not clipped [M3: styles/shape/corner-radius-scale].

## Accessibility

No rule until the base theme (CLAUDE.md).

Checked: 9 Dec 2026 · M3: styles/shape, styles/shape/corner-radius-scale, styles/shape/overview-principles · MWG: none · Every site: a site gets its shape from its theme's ten steps; an app uses the steps and adds none.
