# Customization

What a site owner and a theme may change, and what they may not.

## Overview

Material 3 customizes a product through dynamic colour, custom colour schemes, tonal palettes and a set of colour groups (Primary, Secondary, Tertiary, Neutral, Neutral Variant). The CMS gives the site owner the colours, and the theme the shapes, fonts, motion and look of parts. Nobody changes a rule. [M3: foundations/customization]

## Specs

| What | Who sets it | Where | Values |
| :--- | :--- | :--- | :--- |
| Colour roles | The site owner | *Business > Colors* (`src/Colors.tsx`) | A scheme: Tonal spot, Neutral, Vibrant, Expressive, Fidelity, Content, Monochrome, Rainbow, Fruit salad, or Custom (core colours). Light and dark come from the scheme. |
| Section colours | The writer | A section's colour in the text | Primary, Secondary, Tertiary or surface. Painted with Material 3's container of the colour and its on-colour. |
| Motion scheme | The site owner, else the theme (`"motion"` in `theme.json`), else the standard one | *Appearance > Motion* | `expressive`, `standard`, `calm`. The scheme is `data-motion-scheme` on `<html>`. |
| Fonts | The theme, or the site owner's choice | `--mo-ref-typeface-brand` and `--mo-ref-typeface-plain` | Brand: display, headline and title-large. Plain: the other eight type roles. |
| Shapes, elevation, state layers | The theme | `--mo-sys-shape-corner-*`, `--mo-sys-elevation-level*`, `--mo-sys-state-*` | Material 3's scale; a theme changes values. |
| A component's look | The theme | `--mo-comp-<component>-*` on the component | Material 3's tokens (see [design-tokens](design-tokens.md)). |

## Guidelines

1. **A theme writes no colour value.** The site's colours are the owner's, chosen in the colour editor, which is responsible for contrast. A theme reads the roles and sets none. [Owner, 26 Nov 2026; skill `theme`; `lib/accessibility.mjs`]
2. **A theme sets fonts only through the two typeface tokens.** The type scale (15 roles, classes `mo-type-<role>`) reads them. A theme brings no font system of its own. [M3: ref typefaces; `docs/type-classes.md`]
3. **Fonts are self-hosted.** Every font a theme, a site or the store brings is copied into the site's build and served from the site's address. Text stays stable while the font loads: a fallback with `font-size-adjust`, and the two fallback tokens (sans-serif and serif). [Owner, 9 Dec 2026; MWG `visually-stable-font-fallbacks`]
4. **A theme brings no durations or easing.** Motion comes from the scheme's springs (`--mo-sys-motion-spring-*`, `motionTiming` and `motionSpring` in `lib/motion.ts`). A visitor who asked for reduced motion gets none. The `calm` scheme moves quickly with no overshoot and shows sections at once. [`lib/motion.ts`; skill `theme`; MWG `motion`]
5. **A theme builds on Material.** It names its parent, may add parts and values, and must style every standard block. Unknown optional keys in its `theme.json` are ignored. Material's id is `material`. [Spec `2026-12-05-1-0-contract-settlement-design`, 3; skill `theme`]
6. **Cascade order is base, then theme, then the site's custom CSS.** [Spec `2026-12-05-1-0-contract-settlement-design`, 3]
7. **Dark mode and colour scheme** follow the visitor's preference and adapt the browser's own parts (scrollbars, form controls). [M3: dynamic colour; MWG `dark-mode`]
8. **Section colours need no extra selectors.** A part that uses the normal tokens follows every section colour, because the remap is in `theme/styles/tokens/material/sys.css`. [CLAUDE.md, *Colours in editor-drawn block parts*; owner, 21 Nov 2026]

## Accessibility

No WCAG rule until the base theme. A theme's `accessibility.json` and its statement still classify what it meets. See [accessibility](accessibility.md).

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/customization · MWG: `dark-mode`, `motion`, `visually-stable-font-fallbacks` · Every site: a site picks its colours and motion scheme; a theme sets fonts, shapes and component tokens; neither changes a rule.
