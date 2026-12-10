# Color

The colour roles every part of a site and of the editor is painted with, and who chooses their values.

## Overview

- Material 3 has 26 colour roles in six groups: primary, secondary, tertiary, error, surface and outline. Each accent group has the colour, its on-colour, its container and the container's on-colour. Surface has five containers (lowest, low, default, high, highest), `on surface`, `on surface variant`, three inverse roles, and `outline` with `outline variant` [M3: styles/color/roles].
- A `container` role is a fill and never text or an icon. An `on-` role is text or an icon on its paired parent. Roles are used only in their intended pairs, so contrast holds [M3: styles/color/roles].
- Surface mappings for layout regions stay the same across breakpoints [M3: styles/color/roles].
- Every role is a token, `--mo-sys-color-<role>`. A part reads the role by name (`var(--mo-sys-color-surface-container-low)`).

## Who chooses colours

- The site owner chooses colours in the colour editor (`src/Colors.tsx`). `colorsCss` (`lib/colors.ts`) writes the 45 roles into the page (owner, 26 Nov 2026: "No, the colors are chosen by the user. Our color editor is responsible for contrast").
- A theme writes no colour value. It names which role a part takes, and sets component tokens to roles only (skill `theme`).
- The 45 roles are registered with `@property`, so a faulty value falls back to the registered `initial-value` and never breaks the page (`docs/theme-token-files.md`).

## Section colours

A section on Primary, Secondary or Tertiary is painted with M3's container of its colour, with the container's on-colour for text and icons. The remap is declared once, in `theme/styles/tokens/material/sys.css`: the site's `.mo-text-section` with its `mo-is-<color>` kinds, and the editor's `[data-section-color]` nodes. A part that uses the normal tokens follows every section colour by itself (CLAUDE.md, *Colours in editor-drawn block parts*).

## Guidelines

1. **Only roles and `currentColor`.** Colours in `src/editor.css` and `src/Inline*.tsx` come only from the `--mo-*` roles and `currentColor`. Never a fixed value (CLAUDE.md, *Colours in editor-drawn block parts*).
2. **Never a mix of two roles.** A `color-mix` that blends one role into another is not allowed. The only mixes are M3's own: a state layer (colour with an opacity token), a scrim and a shadow (CLAUDE.md, *Colours in editor-drawn block parts*). A mix sits in the declaration of a token, never in a painting property (owner, 4 Dec 2026: "If there is a calculation the calculation must be in a token").
3. **A role is declared as another role** and as nothing else.
4. **Surface containers separate overlapping areas.** Overlapping containment areas take different container roles [M3: styles/elevation/applying-elevation].
5. **Pair roles as M3 prints them.** Text on `surface-container-*` is `on-surface`, on a filled accent it is its `on-` role [M3: styles/color/roles].

## Checks

`npm run check:editor-colors` fails on a fixed colour (its allowlist gives the reasons). `npm run check:color-roles` fails on a mix of a role and on a role declared as anything but another role (allowlist `scripts/color-roles.allow.mjs`, which only shrinks). `npm run check:screens` checks text, placeholder, slot icons and outline of every `inlineBlocks` entry on every section colour.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility*).

Checked: 9 Dec 2026 · M3: styles/color/roles, styles/color/system/overview, styles/elevation/applying-elevation · MWG: color · Every site: a site gets its colours from its owner's colour editor and a theme or app only names roles.
