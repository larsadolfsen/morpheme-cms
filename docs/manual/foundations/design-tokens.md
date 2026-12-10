# Design tokens

Every value a part of the CMS paints or sizes is a named token. This page says the layers, where each is declared, and how a rule reads one.

## Overview

- **Three layers,** as Material 3 prints them. Reference tokens (`--mo-ref-*`) hold raw values. System tokens (`--mo-sys-*`) give a reference token a meaning (a colour role, a type scale entry, a shape, a motion spring). Component tokens (`--mo-comp-<component>-*`) are what one component reads. A system token points to reference tokens, and a component token points to system or reference tokens, never to a hex value. [M3: foundations/design-tokens/overview; owner, 17 Nov 2026]
- **Names.** A token takes Material 3's name with `md.` replaced by `--mo-` and dots by dashes (`md.comp.icon-button.filled.container.color` is `--mo-comp-icon-button-filled-container-color`). A token with no Material 3 name is listed with its reason in `scripts/m3-tokens.ours.mjs`. [M3: design-tokens/overview; owner, 4 Dec 2026]
- **Prefix.** Every class and every custom property of the CMS, of a theme and of an app starts with `mo-`. [Owner, 18 Nov 2026; `docs/class-names.md`]

## Specs

- **Where tokens are declared.** Every custom-property declaration is in `theme/styles/tokens/`, apart from the rules that use it: one folder per family (`base`, `ui`, `blocks`, `cards`, `lists`, `layout`, `material`), each with `ref.css`, `sys.css` and `comp/<component>.css`. A session that works on one component opens one small file. [Owner, 16 Nov 2026: "convert all tokens to their own css"; `docs/theme-token-files.md`]
- **Registered tokens.** A token that has a type is registered with `@property` (`registry.css`, written by `node scripts/gen-token-registry.mjs`). A faulty value from a theme falls back to the registered `initial-value`, so a theme cannot break a component with one wrong value. [`docs/theme-token-files.md`]
- **Adding a token** means: declare it in its token file with M3's value, register it, run the generator, and list it in `scripts/m3-tokens.ours.mjs` when M3 has no name for it. [`docs/theme-token-files.md`, *Adding a token*]
- **System tokens in use:** colour roles `--mo-sys-color-*` (45 roles), type `--mo-sys-typescale-*`, shape `--mo-sys-shape-corner-*` (none, extra-small … extra-large, increased steps, full), elevation `--mo-sys-elevation-level0…5-*`, state `--mo-sys-state-*` (hover, focus, pressed, dragged, disabled opacities, focus indicator), motion `--mo-sys-motion-spring-{fast,default,slow}-{spatial,effects}` with a `-duration`, grid `--mo-sys-grid-{gutter,margin,layout-columns}`, target `--mo-sys-target-size`. [Code: `theme/styles/tokens/*/sys.css`]
- **Reference tokens in use:** `--mo-ref-breakpoint-*` (see [layout](layout.md)) and the two typefaces `--mo-ref-typeface-brand` and `--mo-ref-typeface-plain` (see [customization](customization.md)). [Code: `theme/styles/tokens/base/ref.css`]

## Guidelines

1. **Every value is a token.** A property that paints or sizes (a colour, a length other than `0`, an opacity, a time, a shadow) reads one `var(--mo-…)`. A literal sits only in a token's declaration. [Owner, 4 Dec 2026: "Everything must come from a token. If there is a calculation the calculation must be in a token."]
2. **A calculation sits in a token's declaration,** never in the property that paints. `color-mix()` and `calc()` are the value of a `--mo-…` token. Where Material 3 prints a colour and an opacity, both are tokens and a third token holds their mix. [Owner, 4 Dec 2026: "the calculated value sits in the token declaration rather than the css"; plan `2026-12-04-token-pattern`]
3. **No fallback.** A rule reads `var(--mo-…)` with no second argument. Every token is declared with its Material 3 value, so nothing is left to fall back to. A `var(--mo-…)` that nothing declares fails the check. [Owner, 3 Dec 2026; CLAUDE.md, *No backwards compatibility, no fallback*]
4. **A component declares its tokens on the component,** in `@layer components`, with the base selector in `:where()` (`:where(.mo-icon-button)`) so its specificity stays low. Material's values come after, in the same layer. System and reference tokens stay on `:root`. [Plan `2026-12-04-token-pattern`, rule 4; MWG `css`: cascade layers and `:where()`]
5. **A state switches tokens; one rule paints.** A component has a few current-value tokens (container, icon, outline). A kind, size or state only sets them to Material 3's tokens; one rule reads them and paints. Every hover, focus and pressed selector excludes `:is(:disabled, [aria-disabled='true'])`. [Plan `2026-12-04-token-pattern`, rule 5; MWG `css`: `:not()` instead of overrides]
6. **A context sets Material 3's tokens on the component inside it,** never on itself and never a current-value token. [Plan `2026-12-04-token-pattern`, rule 6]
7. **A theme sets values, not rules.** A theme sets a component's tokens on the component and system tokens on `:root`, unlayered, so they win over the CMS. It sets Material 3's tokens (the pairs), never a current-value token, and its own tokens are named `--<theme id>-<part>-…`. The token rule applies to themes. [Plan `2026-12-04-token-pattern`, rule 8; owner, 5 Dec 2026, spec `2026-12-05-1-0-contract-settlement-design`, 3]
8. **Higher-order tokens react.** A token that changes a whole group (density, a theme) is set on a container; descendants read it. [MWG `design-token-reactivity`]
9. **Colours in the editor's own block parts** come only from the theme's context tokens, the `--mo-*` roles and `currentColor`. A mix of a role is allowed only in a token's declaration, as Material 3's pair. [CLAUDE.md, *Colours in editor-drawn block parts*; plan `2026-12-04-token-pattern`]

## Accessibility

No WCAG rule until the base theme. See [accessibility](accessibility.md).

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/design-tokens/overview · MWG: `css`, `design-token-reactivity` · Every site: a site and a theme read the same token names with no fallback; a theme sets values only.
