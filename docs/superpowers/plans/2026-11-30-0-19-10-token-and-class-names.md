# 0.19.11 Token and class names (plan)

**Renumbered 0.19.11** (owner, 3 Dec 2026), after 0.19.10 *Clean foundation* (`plans/2026-12-03-0-19-10-clean-foundation.md`), which
deletes the rename maps, `scripts/m3-names.json`, `check:token-names` and the code migration. Outside the owner's quotes, 0.19.10 in
this plan means 0.19.11; the plan is brought up to date for its PM before 0.19.11 starts.

**Status**: Written 30 Nov 2026 as 0.19.20 (owner: *"plan this in 0.19.20"*, *"we do not have to have backwards compatibility. Not yet."*); renumbered 0.19.10 (owner, 1 Dec 2026: *"this is a version about fixing mo token and class names"*, *"It should be 0.19.10"*). Not ready for a PM until the open questions below are answered and the M3 facts are read from the real pages.
**Target Branch**: `feature/0.19.11`, cut by its PM when 0.19.11 starts (the earlier `feature/0.19.10-m3-standardization` is stale); PM `/pm 0.19.11`.
**Version**: `0.19.10` set in `package.json`, `package-lock.json`, and `starter/package.json`.
**Goal**: Follow Google Material Design 3 (MD3) 100%, prefixing all classes and tokens with `mo-`, establishing a zero-guesswork standardized system that vibe coders and AI agents can rely on.

## Decided and checked (1 Dec 2026)

1. **No migration script; Venus and the apps are fixed instead** (owner, 1 Dec 2026: "We need to fix Venus and apps, but we don't need a
   migration script"). The rename maps and AST scripts go (batch 01), and `lib/migrate-code-maps.mjs` no longer rewrites a site's themes
   and apps for these names. Instead, every theme and app the owner has (`morpheme-apps`: Venus and the store apps; Sara's own app
   *Sara* in her site's repository) gets a new version with the new names, and `THEME_API`/`APP_API` are raised so an old theme or app
   is named, not silently broken. Each batch lists what it renames in Venus and the apps. **Venus, the store apps and *Sara* are fixed
   in 0.19.11** (owner, 1 Dec 2026: "Let's fix Venus in 0.19.11", then "Together with Venus in 0.19.11"), the version after this one;
   until then a site with any of them (Sara's) does not take 0.19.10, because the raised `THEME_API`/`APP_API` holds its update back. The raise itself happens once, in 0.19.13 (1.0 settlement spec, 1.4; shared-parts plan, step 5).
2. **The M3 facts, read from the real pages with Playwright on 1 Dec 2026** (Architect), and from `docs/m3-tokens`:
   - Confirmed: every component page linked here exists, *Scroll fields* included. Segmented buttons: "no longer recommended in the
     Material 3 expressive update … use the connected button group instead". FAB: "Small FAB size is no longer recommended", "Surface
     color FABs are no longer recommended" (both "still available", so dropping them follows Expressive). Button heights 32, 40, 56, 96,
     136 dp and FAB 56, 80, 96 dp (`md.comp.button.*.container.height`, `md.comp.fab*.container.height`). Switch icons 16 dp selected and
     unselected. App bars: "Four variants: Search app bar, small, medium flexible, large flexible"; the old medium and large "are no
     longer recommended"; centred text is an option of the small app bar, not a variant. Icon buttons: filled, tonal, outlined, standard.
     Progress indicators: determinate and indeterminate, flat and wavy, thickness default 4 dp and variable. Tooltips: plain and rich.
   - Corrected below: the app bars live at `/components/app-bars/` and their Expressive tokens are `md.comp.app-bar.*`, so
     `--mo-comp-app-bar-*` (`top-app-bar` is the baseline set); the shape scale also has *large increased* 20 dp, *extra large increased*
     32 dp and *extra extra large* 48 dp (`/styles/shape/corner-radius-scale`); motion is M3's physics system with springs, which
     "is replacing the previous system based on easing and duration" (`/styles/motion/overview`), as the owner's motion rule already
     has; three foundation links were dead or moved (color roles, shape overview, shape scale).
3. **0.19.9 comes first** (owner, 1 Dec 2026: "What about moving all the new gaps to 0.19.9, and then close 0.19.8 with what we
   have"): page transitions and Lightbox zoom, released before this version, so 0.19.10 converts the names it adds too. The version
   rule's skip from 0.19.8 to 0.19.10 (already merged into the feature, #1361) is then not used; it stays, as it does no harm.
4. **Conversion only** (owner, 1 Dec 2026: "I don't want any coding in 0.19.10, only conversion"). 0.19.10 renames what exists to M3's
   names: tokens, classes, props and their values' names, the i18n keys that carry an old name, legacy class names (`mo-dropdown-menu`,
   `mo-drawer`) and duplicate tokens that stand in for an M3 role. The checks and scripts change only as far as the renames need (the
   rename maps go, the checks read the new names) and batch 01's version-rule step (already merged; unused once 0.19.9 is out, item 3). Nothing
   looks or works differently afterwards: no value changes, no variant dropped, no new check, script, token or document. Taken out of
   this plan (Architect, 1 Dec 2026):
   - **Values that differ from M3** (the `fix` entries in `scripts/m3-render.allow.mjs` and `scripts/m3-tokens.allow.mjs`: colours,
     heights, widths, icon and label sizes, line heights; the outlined card's colours; the slider label's colour pair; the switch icon
     size; checking the button heights) and **dropping M3's deprecated variants** (the small and surface FAB, the segmented button in
     favour of the connected button group, the cards' `actionsAlign` prop): gaps 25 and 26 of `specs/2026-12-01-m3-gap-register.md`,
     moved to 0.19.9 (owner, 2 Dec 2026: "wouldn't it make sense to do this in 0.19.9", "Go"), so 0.19.10 starts with no `fix` entry
     left to carry.
   - **The vibe-coding reference** (section 5, a generator and its check): 0.27.1, the developer guide generated for people and LLMs.
   Except the shared-parts plan (`plans/2026-12-05-shared-parts.md`), which 0.19.11 also builds, with its tokens, markup and check (owner, 5 Dec 2026: "Yes").
5. **New names already follow this scheme** (owner, 2 Dec 2026: "6 yes", "Go"). Every token or class added in 0.19.8 and 0.19.9 is
   named as this plan names it: `--mo-` plus M3's token name, `.mo-<component>`, `__<part>` and `mo-is-<variant|state|size>`. So 0.19.10
   has nothing new to convert. A part M3 names in several components, for the same kind of part, is `.mo-<part>` (shared-parts plan, rule 1; owner, 5 Dec 2026: "Yes").

---

## 1. Executive Summary & Core Principles

### 1.1 The Vibe-Coder Standard
> *"First user > developers/llms > income... Vibe coders are not developers! This means it must be simple for them."* (Owner, 27 Nov 2026)

When vibe coders or AI assistants look at [m3.material.io](https://m3.material.io), they should not have to learn custom Morpheme dialects (such as calling a standard list "plainlist" or having inverted defaults where `listClass` defaults to segmented).

Every component, variant, subpart, state, and token must map **1-to-1**:
1. **Tokens**: MD3 token dots become dashes, prefixed with `--mo-` (`md.comp.list.list-item.container.color` → `--mo-comp-list-list-item-container-color`).
2. **Component Roots**: `.mo-<component>` (e.g. `.mo-list`, `.mo-card`, `.mo-button`, `.mo-dialog`).
3. **Subparts**: BEM syntax `.mo-<component>__<part>` (e.g. `.mo-card__actions`, `.mo-card__divider`); a part M3 names in several components is `.mo-<part>` (e.g. `.mo-label-text`; `plans/2026-12-05-shared-parts.md`, rule 1).
4. **Subpart Modifiers / Subclasses**: Controlled via canonical modifier classes `.mo-is-<variant>` on that subpart or root (e.g. `.mo-is-segmented`, `.mo-is-modal`). Do not invent non-M3 layout props unless required by a concrete screen.
5. **States**: `.mo-is-<state>` (`mo-is-selected`, `mo-is-hovered`, `mo-is-focused`, `mo-is-pressed`, `mo-is-disabled`, `mo-is-dragged`, `mo-is-indeterminate`).
6. **Sizes**: `.mo-is-<size>` (`mo-is-xsmall`, `mo-is-small`, `mo-is-medium`, `mo-is-large`, `mo-is-xlarge`) matching M3 height scales.

### 1.2 Zero Backwards Compatibility (Clean Slate)
Owner rule, 30 Nov 2026: *"we do not have to have backwards compatibility. Not yet."*
This fundamentally streamlines the implementation and keeps the surface area minimal:
- **No Deprecation Aliases or Shims**: Never keep transitional aliases like `export const plainListClass = standardListClass` or list token aliases. Legacy aliases pollute IDE autocompletion and confuse vibe coders and LLMs.
- **Drop Old Token Aliases in Place**: Remove backward-compatibility fallbacks in CSS (such as `--mo-comp-list-item-two-line-min-height`). Every component and token file only defines and references the canonical M3 name (`--mo-comp-list-list-item-two-line-container-height`).
- **In-Place Hard Migration**: Every call site across `src/`, `theme/`, `lib/`, and `demo/` is migrated directly to the canonical MD3 name in the same batch.
- **Drop Legacy Rename Maps & AST Scripts**: done in 0.19.10, *Clean foundation*, step 2 (`scripts/m3-names.json`, `scripts/renamed-*.json`, `scripts/rename-*.mjs`, `check:token-names`, the `renamed` bucket of `check-m3-names.mjs`, `RENAMED` in `mo-names.mjs`, `lib/migrate-code*`).
- **Consolidate Exception Lists**: Merge exception lists into `scripts/m3-names.ours.mjs` (which holds both `tokens` and `classes`), update `scripts/check-m3-tokens.mjs` to read from it, and delete `scripts/m3-tokens.ours.mjs` and `scripts/m3-tokens.renames.mjs`.
- **Target Real "Ours" Bloat**: Strip broad component wildcards (`--mo-comp-*-*`) from `scripts/m3-names.ours.mjs` batch by batch, removing duplicate tokens that mirror M3 roles or state layers.
- **Gates**: `check:m3-names`, `check:m3-tokens`, `check:mo-names`, `check:types` and `npm run check:m3-render` stay green with the new names. The `fix` entries of `scripts/m3-tokens.allow.mjs` and `scripts/m3-render.allow.mjs` stay (values are 0.19.9's, decided item 4); only entries whose names change are renamed.

---

## 2. Core Architecture: Subparts & Canonical Naming

### 2.1 Card Subparts & Layout
Component anatomy in MD3 contains clear sub-elements. In Morpheme, card subparts exist in `theme/ui/Card.tsx` and `theme/styles/ui/card.css`:
1. **Subpart Base Classes**:
   - Always `.mo-<component>__<part>`.
   - Card Action Area: `.mo-card__actions`
   - Card Media: `.mo-card__media`
   - Card Headline: `.mo-card__headline`
   - Card Subhead: `.mo-card__subhead`
   - Card Supporting Text: `.mo-card__supporting-text`
   - Card Content: `.mo-card__content`
   - Card Full-Width Divider: `.mo-card__divider` (M3 Divider: separates interactive actions from content)
2. **Adherence to M3 Specs**:
   - `actionsAlign` stays for now (dropped in 0.19.9, decided item 4).
   - Card action area uses standard flexbox alignment. Elements placed inside `.mo-card__actions` are standard theme components:
     - Prominent action: `<Button kind="filled">` or `<Button kind="tonal">`
     - Low-emphasis action: `<Button kind="text">`
     - Supplemental action: `<IconButton>`
3. **Token Control**:
   - `--mo-comp-outlined-card-outline-color`, `--mo-comp-outlined-card-container-color` (their values are set in 0.19.9).
   - Prune `--mo-comp-card-*` wildcard from `scripts/m3-names.ours.mjs`.

---

## 3. Master MD3 Catalog (All 37 Components & 7 Style Foundations)

Every component implemented in Morpheme CMS links directly to all 4 tabs of the official Material Design 3 specification:

### 3.1 Actions & Buttons (8 components)
- **Buttons** (Elevated, Filled, Filled Tonal, Outlined, Text):
  - [Overview](https://m3.material.io/components/buttons/overview) | [Specs](https://m3.material.io/components/buttons/specs) | [Guidelines](https://m3.material.io/components/buttons/guidelines) | [Accessibility](https://m3.material.io/components/buttons/accessibility)
  - Class: `.mo-button`, `.mo-is-elevated`, `.mo-is-filled`, `.mo-is-tonal`, `.mo-is-outlined`, `.mo-is-text`
  - Tokens: `--mo-comp-button-*`, `--mo-comp-elevated-button-*`, `--mo-comp-filled-button-*`, `--mo-comp-outlined-button-*`, `--mo-comp-text-button-*`
- **Button Groups**:
  - [Overview](https://m3.material.io/components/button-groups/overview) | [Specs](https://m3.material.io/components/button-groups/specs) | [Guidelines](https://m3.material.io/components/button-groups/guidelines) | [Accessibility](https://m3.material.io/components/button-groups/accessibility)
  - Class: `.mo-button-group`, `.mo-is-connected`
  - Tokens: `--mo-comp-button-group-*`
- **Segmented Buttons**:
  - [Overview](https://m3.material.io/components/segmented-buttons/overview) | [Specs](https://m3.material.io/components/segmented-buttons/specs) | [Guidelines](https://m3.material.io/components/segmented-buttons/guidelines) | [Accessibility](https://m3.material.io/components/segmented-buttons/accessibility)
  - Note: Baseline variant superseded in M3 Expressive by connected Button Groups (`ButtonGroup.tsx`). The baseline variant is dropped in 0.19.9 (decided item 4).
- **Split Button**:
  - [Overview](https://m3.material.io/components/split-button/overview) | [Specs](https://m3.material.io/components/split-button/specs) | [Guidelines](https://m3.material.io/components/split-button/guidelines) | [Accessibility](https://m3.material.io/components/split-button/accessibility)
  - Class: `.mo-split-button`, `.mo-split-button__leading`, `.mo-split-button__trailing`
  - Tokens: `--mo-comp-split-button-*`
- **Icon Buttons**:
  - [Overview](https://m3.material.io/components/icon-buttons/overview) | [Specs](https://m3.material.io/components/icon-buttons/specs) | [Guidelines](https://m3.material.io/components/icon-buttons/guidelines) | [Accessibility](https://m3.material.io/components/icon-buttons/accessibility)
  - Class: `.mo-icon-button`, `.mo-is-standard`, `.mo-is-filled`, `.mo-is-tonal`, `.mo-is-outlined`
  - Tokens: `--mo-comp-icon-button-*`, `--mo-comp-outlined-icon-button-*`
- **Floating Action Button (FAB)**:
  - [Overview](https://m3.material.io/components/floating-action-button/overview) | [Specs](https://m3.material.io/components/floating-action-button/specs) | [Guidelines](https://m3.material.io/components/floating-action-button/guidelines) | [Accessibility](https://m3.material.io/components/floating-action-button/accessibility)
  - Class: `.mo-fab`, `.mo-is-medium`, `.mo-is-large` (M3 Expressive uses sizes 56 / 80 / 96 dp and 6 container tones; the deprecated small and surface FAB are dropped in 0.19.9).
  - Tokens: `--mo-comp-fab-*`
- **Extended FAB**:
  - [Overview](https://m3.material.io/components/extended-fab/overview) | [Specs](https://m3.material.io/components/extended-fab/specs) | [Guidelines](https://m3.material.io/components/extended-fab/guidelines) | [Accessibility](https://m3.material.io/components/extended-fab/accessibility)
  - Class: `.mo-extended-fab`, `.mo-icon`, `.mo-label-text` (shared parts)
  - Tokens: `--mo-comp-extended-fab-*`
- **FAB Menu**:
  - [Overview](https://m3.material.io/components/fab-menu/overview) | [Specs](https://m3.material.io/components/fab-menu/specs) | [Guidelines](https://m3.material.io/components/fab-menu/guidelines) | [Accessibility](https://m3.material.io/components/fab-menu/accessibility)
  - Class: `.mo-fab-menu`, `.mo-fab-menu__item`
  - Tokens: `--mo-comp-fab-menu-*`

---

### 3.2 Containment, Surfaces, Lists & Menus (8 components)
- **Cards** (Elevated, Filled, Outlined):
  - [Overview](https://m3.material.io/components/cards/overview) | [Specs](https://m3.material.io/components/cards/specs) | [Guidelines](https://m3.material.io/components/cards/guidelines) | [Accessibility](https://m3.material.io/components/cards/accessibility)
  - Class: `.mo-card`, `.mo-is-elevated`, `.mo-is-filled`, `.mo-is-outlined`, `.mo-card__media`, `.mo-card__actions`, `.mo-card__divider`
  - Tokens: `--mo-comp-elevated-card-*`, `--mo-comp-filled-card-*`, `--mo-comp-outlined-card-*`
- **Lists** (Standard & Segmented):
  - [Overview](https://m3.material.io/components/lists/overview) | [Specs](https://m3.material.io/components/lists/specs) | [Guidelines](https://m3.material.io/components/lists/guidelines) | [Accessibility](https://m3.material.io/components/lists/accessibility)
  - Class: `.mo-list`, `.mo-is-segmented`, `.mo-list-item`, `.mo-label-text`, `.mo-supporting-text`, `.mo-avatar` (shared parts)
  - Modifiers: `.mo-is-selected`, `.mo-is-disabled`, `.mo-is-dragged`, `.mo-is-divided`, `.mo-is-expanded`
  - Tokens: `--mo-comp-list-*`, `--mo-comp-list-list-item-*`
- **Menus**:
  - [Overview](https://m3.material.io/components/menus/overview) | [Specs](https://m3.material.io/components/menus/specs) | [Guidelines](https://m3.material.io/components/menus/guidelines) | [Accessibility](https://m3.material.io/components/menus/accessibility)
  - Class: `.mo-menu`, `.mo-menu-item`, the theme's Divider (`.mo-divider`, shared parts) (replace legacy `.mo-dropdown-menu` with `.mo-menu`)
  - Tokens: `--mo-comp-menu-*`, `--mo-comp-menus-*`
- **Carousel**:
  - [Overview](https://m3.material.io/components/carousel/overview) | [Specs](https://m3.material.io/components/carousel/specs) | [Guidelines](https://m3.material.io/components/carousel/guidelines) | [Accessibility](https://m3.material.io/components/carousel/accessibility)
  - Class: `.mo-carousel`, `.mo-carousel__item`, `.mo-carousel__mask`
  - Tokens: `--mo-comp-carousel-*`
- **Dialogs** (Basic & Full-screen):
  - [Overview](https://m3.material.io/components/dialogs/overview) | [Specs](https://m3.material.io/components/dialogs/specs) | [Guidelines](https://m3.material.io/components/dialogs/guidelines) | [Accessibility](https://m3.material.io/components/dialogs/accessibility)
  - Class: `.mo-dialog`, `.mo-is-full-screen` (used below 600dp), `.mo-dialog__headline`, `.mo-dialog__content`, `.mo-dialog__actions`
  - Tokens: `--mo-comp-dialog-*`
- **Divider**:
  - [Overview](https://m3.material.io/components/divider/overview) | [Specs](https://m3.material.io/components/divider/specs) | [Guidelines](https://m3.material.io/components/divider/guidelines) | [Accessibility](https://m3.material.io/components/divider/accessibility)
  - Class: `.mo-divider`
  - Tokens: `--mo-comp-divider-*`
- **Sheets: Bottom**:
  - [Overview](https://m3.material.io/components/bottom-sheets/overview) | [Specs](https://m3.material.io/components/bottom-sheets/specs) | [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines) | [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility)
  - Class: `.mo-bottom-sheet`, `.mo-bottom-sheet__drag-handle`
  - Tokens: `--mo-comp-sheet-bottom-*`
- **Sheets: Side**:
  - [Overview](https://m3.material.io/components/side-sheets/overview) | [Specs](https://m3.material.io/components/side-sheets/specs) | [Guidelines](https://m3.material.io/components/side-sheets/guidelines) | [Accessibility](https://m3.material.io/components/side-sheets/accessibility)
  - Class: `.mo-side-sheet`, `.mo-is-docked`, `.mo-is-modal`
  - Tokens: `--mo-comp-sheet-side-*`

---

### 3.3 Navigation & App Bars (7 components)
- **App bars** (Search, Small, Medium flexible, Large flexible; centred text is an option of Small):
  - [Overview](https://m3.material.io/components/app-bars/overview) | [Specs](https://m3.material.io/components/app-bars/specs) | [Guidelines](https://m3.material.io/components/app-bars/guidelines) | [Accessibility](https://m3.material.io/components/app-bars/accessibility)
  - Class: `.mo-app-bar` (M3's name; replaces `.mo-top-app-bar`), `.mo-is-small`, `.mo-is-medium-flexible`, `.mo-is-large-flexible`, `.mo-is-search`, `.mo-is-centered` (small only)
  - Tokens: `--mo-comp-app-bar-*` (M3 Expressive `md.comp.app-bar.*`; `md.comp.top-app-bar.*` is the baseline set)
- **Navigation Bar**:
  - [Overview](https://m3.material.io/components/navigation-bar/overview) | [Specs](https://m3.material.io/components/navigation-bar/specs) | [Guidelines](https://m3.material.io/components/navigation-bar/guidelines) | [Accessibility](https://m3.material.io/components/navigation-bar/accessibility)
  - Class: `.mo-navigation-bar`, `.mo-navigation-bar__item`, `.mo-active-indicator` (shared parts)
  - Tokens: `--mo-comp-navigation-bar-*`, `--mo-comp-nav-bar-*`
- **Navigation Drawer**:
  - [Overview](https://m3.material.io/components/navigation-drawer/overview) | [Specs](https://m3.material.io/components/navigation-drawer/specs) | [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines) | [Accessibility](https://m3.material.io/components/navigation-drawer/accessibility)
  - Class: `.mo-navigation-drawer`, `.mo-is-modal`, `.mo-is-standard` (replace legacy `.mo-drawer` with `.mo-navigation-drawer`)
  - Tokens: `--mo-comp-navigation-drawer-*`
- **Navigation Rail**:
  - [Overview](https://m3.material.io/components/navigation-rail/overview) | [Specs](https://m3.material.io/components/navigation-rail/specs) | [Guidelines](https://m3.material.io/components/navigation-rail/guidelines) | [Accessibility](https://m3.material.io/components/navigation-rail/accessibility)
  - Class: `.mo-navigation-rail`, `.mo-is-collapsed`, `.mo-is-expanded`
  - Tokens: `--mo-comp-navigation-rail-*`, `--mo-comp-nav-rail-*`
- **Tabs** (Primary & Secondary):
  - [Overview](https://m3.material.io/components/tabs/overview) | [Specs](https://m3.material.io/components/tabs/specs) | [Guidelines](https://m3.material.io/components/tabs/guidelines) | [Accessibility](https://m3.material.io/components/tabs/accessibility)
  - Class: `.mo-tabs`, `.mo-is-primary`, `.mo-is-secondary`, `.mo-tabs__tab`
  - Tokens: `--mo-comp-primary-navigation-tab-*`, `--mo-comp-secondary-navigation-tab-*`
- **Toolbars**:
  - [Overview](https://m3.material.io/components/toolbars/overview) | [Specs](https://m3.material.io/components/toolbars/specs) | [Guidelines](https://m3.material.io/components/toolbars/guidelines) | [Accessibility](https://m3.material.io/components/toolbars/accessibility)
  - Class: `.mo-toolbar`, `.mo-is-docked`, `.mo-is-floating`
  - Tokens: `--mo-comp-toolbar-*`
- **Search** (Search Bar & Search View):
  - [Overview](https://m3.material.io/components/search/overview) | [Specs](https://m3.material.io/components/search/specs) | [Guidelines](https://m3.material.io/components/search/guidelines) | [Accessibility](https://m3.material.io/components/search/accessibility)
  - Class: `.mo-search-bar`, `.mo-search-view`
  - Tokens: `--mo-comp-search-bar-*`, `--mo-comp-search-view-*`

---

### 3.4 Selection & Form Inputs (9 components)
- **Checkbox**:
  - [Overview](https://m3.material.io/components/checkbox/overview) | [Specs](https://m3.material.io/components/checkbox/specs) | [Guidelines](https://m3.material.io/components/checkbox/guidelines) | [Accessibility](https://m3.material.io/components/checkbox/accessibility)
  - Class: `.mo-checkbox`, `.mo-checkbox__input`
  - Tokens: `--mo-comp-checkbox-*`
- **Chips** (Assist, Filter, Input, Suggestion):
  - [Overview](https://m3.material.io/components/chips/overview) | [Specs](https://m3.material.io/components/chips/specs) | [Guidelines](https://m3.material.io/components/chips/guidelines) | [Accessibility](https://m3.material.io/components/chips/accessibility)
  - Class: `.mo-chip`, `.mo-chip-set`, `.mo-is-assist`, `.mo-is-filter`, `.mo-is-input`, `.mo-is-suggestion`
  - Tokens: `--mo-comp-assist-chip-*`, `--mo-comp-filter-chip-*`, `--mo-comp-input-chip-*`, `--mo-comp-suggestion-chip-*`
- **Date Pickers** (Docked & Modal):
  - [Overview](https://m3.material.io/components/date-pickers/overview) | [Specs](https://m3.material.io/components/date-pickers/specs) | [Guidelines](https://m3.material.io/components/date-pickers/guidelines) | [Accessibility](https://m3.material.io/components/date-pickers/accessibility)
  - Class: `.mo-date-picker`, `.mo-is-docked`, `.mo-is-modal`
  - Tokens: `--mo-comp-date-picker-*`, `--mo-comp-date-picker-docked-*`, `--mo-comp-date-picker-modal-*`
- **Radio Button**:
  - [Overview](https://m3.material.io/components/radio-button/overview) | [Specs](https://m3.material.io/components/radio-button/specs) | [Guidelines](https://m3.material.io/components/radio-button/guidelines) | [Accessibility](https://m3.material.io/components/radio-button/accessibility)
  - Class: `.mo-radio-button`, `.mo-radio-group`
  - Tokens: `--mo-comp-radio-button-*`
- **Sliders**:
  - [Overview](https://m3.material.io/components/sliders/overview) | [Specs](https://m3.material.io/components/sliders/specs) | [Guidelines](https://m3.material.io/components/sliders/guidelines) | [Accessibility](https://m3.material.io/components/sliders/accessibility)
  - Class: `.mo-slider`, `.mo-slider__track`, `.mo-slider__thumb`, `.mo-slider__indicator`
  - Tokens: `--mo-comp-slider-*` (the label's colour pair is set in 0.19.9)
- **Switch**:
  - [Overview](https://m3.material.io/components/switch/overview) | [Specs](https://m3.material.io/components/switch/specs) | [Guidelines](https://m3.material.io/components/switch/guidelines) | [Accessibility](https://m3.material.io/components/switch/accessibility)
  - Class: `.mo-switch`, `.mo-switch__track`, `.mo-switch__handle`, `.mo-icon` (shared parts)
  - Tokens: `--mo-comp-switch-*`. Both unselected and selected icon sizes are 16dp (`md.comp.switch.unselected.icon.size` = 16dp, `md.comp.switch.selected.icon.size` = 16dp; 24dp is the unselected handle width, not an icon).
- **Text Fields** (Filled & Outlined):
  - [Overview](https://m3.material.io/components/text-fields/overview) | [Specs](https://m3.material.io/components/text-fields/specs) | [Guidelines](https://m3.material.io/components/text-fields/guidelines) | [Accessibility](https://m3.material.io/components/text-fields/accessibility)
  - Class: `.mo-text-field`, `.mo-is-filled`, `.mo-is-outlined`
  - Tokens: `--mo-comp-filled-text-field-*`, `--mo-comp-outlined-text-field-*`
- **Time Pickers**:
  - [Overview](https://m3.material.io/components/time-pickers/overview) | [Specs](https://m3.material.io/components/time-pickers/specs) | [Guidelines](https://m3.material.io/components/time-pickers/guidelines) | [Accessibility](https://m3.material.io/components/time-pickers/accessibility)
  - Class: `.mo-time-picker`, `.mo-time-input`
  - Tokens: `--mo-comp-time-picker-*`, `--mo-comp-time-input-*`
- **Scroll Fields**:
  - [Overview](https://m3.material.io/components/scroll-fields/overview) | [Specs](https://m3.material.io/components/scroll-fields/specs) | [Guidelines](https://m3.material.io/components/scroll-fields/guidelines) | [Accessibility](https://m3.material.io/components/scroll-fields/accessibility)
  - Class: `.mo-scroll-field`, `.mo-scroll-field__list`, `.mo-scroll-field__item`, `.mo-is-small`, `.mo-is-medium`, `.mo-is-large`, `.mo-is-input`
  - Tokens: `--mo-comp-scroll-field-*`

---

### 3.5 Feedback & Communication (5 components)
- **Badges**:
  - [Overview](https://m3.material.io/components/badges/overview) | [Specs](https://m3.material.io/components/badges/specs) | [Guidelines](https://m3.material.io/components/badges/guidelines) | [Accessibility](https://m3.material.io/components/badges/accessibility)
  - Class: `.mo-badge`, `.mo-is-count`
  - Tokens: `--mo-comp-badge-*`
- **Progress Indicators** (Linear & Circular):
  - [Overview](https://m3.material.io/components/progress-indicators/overview) | [Specs](https://m3.material.io/components/progress-indicators/specs) | [Guidelines](https://m3.material.io/components/progress-indicators/guidelines) | [Accessibility](https://m3.material.io/components/progress-indicators/accessibility)
  - Class: `.mo-linear-progress-indicator`, `.mo-circular-progress-indicator`
  - Modifiers: `.mo-is-indeterminate`, `.mo-is-wavy`, `.mo-is-thick`
  - Tokens: `--mo-comp-linear-progress-indicator-*`, `--mo-comp-circular-progress-indicator-*`
- **Loading Indicator**:
  - [Overview](https://m3.material.io/components/loading-indicator/overview) | [Specs](https://m3.material.io/components/loading-indicator/specs) | [Guidelines](https://m3.material.io/components/loading-indicator/guidelines) | [Accessibility](https://m3.material.io/components/loading-indicator/accessibility)
  - Class: `.mo-loading-indicator`
  - Tokens: `--mo-comp-loading-indicator-*`
- **Snackbar**:
  - [Overview](https://m3.material.io/components/snackbar/overview) | [Specs](https://m3.material.io/components/snackbar/specs) | [Guidelines](https://m3.material.io/components/snackbar/guidelines) | [Accessibility](https://m3.material.io/components/snackbar/accessibility)
  - Class: `.mo-snackbar`
  - Tokens: `--mo-comp-snackbar-*`
- **Tooltips** (Plain & Rich):
  - [Overview](https://m3.material.io/components/tooltips/overview) | [Specs](https://m3.material.io/components/tooltips/specs) | [Guidelines](https://m3.material.io/components/tooltips/guidelines) | [Accessibility](https://m3.material.io/components/tooltips/accessibility)
  - Class: `.mo-tooltip`, `.mo-is-plain`, `.mo-is-rich`
  - Tokens: `--mo-comp-plain-tooltip-*`, `--mo-comp-rich-tooltip-*`

---

### 3.6 The 7 MD3 Style Foundations (Styles Sidebar)
Every visual style in Morpheme CMS maps directly to MD3's 7 foundation categories:

1. **Color** ([Overview](https://m3.material.io/styles/color/overview) | [Color roles](https://m3.material.io/styles/color/roles/color-roles)):
   - System tokens: `--mo-sys-color-primary`, `on-primary`, `primary-container`, `on-primary-container`, `surface-container-lowest` to `surface-container-highest`, `outline`, `outline-variant`.
2. **Elevation** ([Overview](https://m3.material.io/styles/elevation/overview) | [Specs](https://m3.material.io/styles/elevation/tokens)):
   - System tokens: `--mo-sys-elevation-level0` through `--mo-sys-elevation-level5` (color & shadow).
3. **Icons** ([Overview](https://m3.material.io/styles/icons/overview)):
   - Exclusively Material Symbols via shared `<Icon>` and `<Svg>`.
4. **Motion** ([Overview](https://m3.material.io/styles/motion/overview)):
   - M3's motion physics system: its spring tokens (page *Spring tokens*, to be quoted when batch 06 is specified), which replace easing and duration (the owner's motion rule: only springs).
5. **Shape** ([Overview](https://m3.material.io/styles/shape/overview-principles) | [Corner radius scale](https://m3.material.io/styles/shape/corner-radius-scale)):
   - System tokens: `--mo-sys-shape-corner-none` (0), `extra-small` (4dp), `small` (8dp), `medium` (12dp), `large` (16dp), `large-increased` (20dp), `extra-large` (28dp), `extra-large-increased` (32dp), `extra-extra-large` (48dp), `full`.
6. **Spacing** ([Overview](https://m3.material.io/foundations/layout/grids-spacing/spacing)):
   - Reference tokens: `--mo-ref-space-*` (50, 100, 200, 300, 400...), Grid tokens `--mo-comp-grid-columns`, `--mo-sys-grid-gutter`, `--mo-sys-grid-margin`.
7. **Typography** ([Overview](https://m3.material.io/styles/typography/overview) | [Specs](https://m3.material.io/styles/typography/type-scale-tokens)):
   - System tokens: `--mo-sys-typescale-*` covering 5 roles (`display`, `headline`, `title`, `body`, `label`) across 3 sizes (`large`, `medium`, `small`) for `-size`, `-line-height`, `-weight`, `-tracking`.

---

## 4. Execution Batches (Detailed Scope & Gates)

The shared-parts batch (`plans/2026-12-05-shared-parts.md`, steps 1 to 3) runs right after batch 01 and before batches 02 to 06; its step 4 runs with 02 to 06, each group in the batch that renames it (owner, 5 Dec 2026).

Each batch is delivered as a verified pull request into `feature/0.19.10-m3-standardization`. Zero backward-compatibility shims are added; all usages are migrated directly in-place.

| Batch | Title | Components Covered (37 total) | Detailed Scope & Actions | Verification Gates |
| :--- | :--- | :--- | :--- | :--- |
| **01** | Tooling & Setup (Clean Slate) | — | • Cut `feature/0.19.10-m3-standardization`, bump version to `0.19.10`, run `node scripts/starter.mjs`.<br>• Update `scripts/version-rule.mjs` and `scripts/version-rule.test.mjs` so jumping from `0.19.8` to `0.19.10` is explicitly permitted on merge to `main` (today the rule allows only one step above `latest`; not needed if a 0.19.9 is released first).<br>• Merge exception lists into `scripts/m3-names.ours.mjs` (which holds both tokens and classes). Update `scripts/check-m3-tokens.mjs` (+ test) to read `ours.tokens` from `scripts/m3-names.ours.mjs`, then delete `scripts/m3-tokens.ours.mjs` and `scripts/m3-tokens.renames.mjs`.<br>• Target real `ours` bloat: identify the 435 wildcards in `scripts/m3-names.ours.mjs` for per-batch pruning.<br>• Rename the 30 `--mo-comp-block-*` tokens (CS11, `theme/styles/tokens/blocks/sys.css`, about 800 uses) to M3's names and remove CS11 from `docs/material-deviations.md`. | `check:m3-names`, `check:m3-tokens`, `check:mo-names`, `check:types`, `check:source`, `static` |
| **02** | Actions & Buttons (M3 Expressive) | **8 components**:<br>• Buttons<br>• Button Groups<br>• Segmented Buttons<br>• Split Button<br>• Icon Buttons<br>• FAB<br>• Extended FAB<br>• FAB Menu | • Rename the classes and tokens of these components to M3's names; the deprecated variants (small and surface FAB, segmented button) are gone already, removed in 0.19.9 (decided item 4).<br>• Prune `--mo-comp-button-*` and `--mo-comp-icon-button-*` wildcards and custom hover/surface tokens from `scripts/m3-names.ours.mjs`. | `check:fast`, `npm run build && npm run check:m3-render`, demo `/blocks/buttons/` |
| **03** | Containment, Surfaces, Lists & Menus | **8 components**:<br>• Cards<br>• Lists<br>• Menus<br>• Carousel<br>• Dialogs<br>• Divider<br>• Bottom Sheets<br>• Side Sheets | • Cards: Prune `--mo-comp-card-*` from `m3-names.ours.mjs`.<br>• Lists: Standardize segmented list from `.mo-list__segmented` to `.mo-list.mo-is-segmented`. Convert item state/variant classes (`__item-selected`, `__item-disabled`, `__item-dragged`, `__dividers-*`, `__expand`) to canonical `mo-is-*`.<br>• Delete internal helper `plainListClass` in `src/ui.tsx` and migrate ~14 call sites to standard list classes directly.<br>• Rename i18n label key `designPlain` → `designStandard` in `src/standard/rows/listParts.ts`, `src/i18n/en-US/blocks.ts`, and `src/i18n/da-DK/blocks.ts`.<br>• Prune `--mo-comp-list-item-*` wildcard and duplicate list tokens from `m3-names.ours.mjs`.<br>• Dialogs: names only; their width values are set in 0.19.9.<br>• Menus, Carousel, Divider, Sheets: Prune `--mo-comp-menu-*` wildcard from `m3-names.ours.mjs`, replace remaining legacy `mo-dropdown-menu` with `mo-menu`. | `check:fast`, `npm run build && npm run check:m3-render`, demo `/blocks/cards/`, demo `/blocks/lists/` |
| **04** | Navigation & App Bars | **7 components**:<br>• App bars<br>• Navigation Bar<br>• Navigation Drawer<br>• Navigation Rail<br>• Tabs<br>• Toolbars<br>• Search (Bar & View) | • App bars: keep M3 Expressive kinds (`small`, `medium-flexible`, `large-flexible`, `search`); tokens `--mo-comp-app-bar-*`. Standardize `.mo-top-app-bar__center` → `.mo-is-centered` and `.mo-top-app-bar__search` → `.mo-is-search`.<br>• Tabs: Verify `.mo-is-primary` / `.mo-is-secondary`.<br>• Navigation: Replace remaining legacy `mo-drawer` with `mo-navigation-drawer`. Prune `--mo-comp-navigation-drawer-*` wildcard. | `check:fast`, `npm run build && npm run check:m3-render`, editor navigation screens |
| **05** | Selection & Form Inputs | **9 components**:<br>• Text Fields<br>• Checkbox<br>• Radio Button<br>• Switch<br>• Sliders<br>• Date Pickers<br>• Time Pickers<br>• Scroll Fields<br>• Chips | • Date Pickers: Standardize `.mo-date-picker__modal` → `.mo-is-modal`.<br>• Scroll Fields: Keep `.mo-is-small`, `.mo-is-medium`, `.mo-is-large`.<br>• Text Fields & Chips: Prune `--mo-comp-text-field-*`. | `check:fast`, `npm run build && npm run check:m3-render`, editor form controls |
| **06** | Feedback and Communication | **5 components**:<br>• Badges<br>• Progress Indicators<br>• Loading Indicator<br>• Snackbar<br>• Tooltips | • Progress Indicators: Standardize modifier classes (`__indeterminate`, `__wavy`, `__thick` → `.mo-is-indeterminate`, `.mo-is-wavy`, `.mo-is-thick`), prune circular progress wildcard.<br>• `scripts/m3-names.ours.mjs`: no component wildcards (`--mo-comp-*-*`), only true CMS additions.<br>• Final gates: Full `npm run check` AND `npm run check:m3-render`. | Full `npm run check`, `npm run check:m3-render` |

---

## 5. The Vibe-Coding Single-File Reference (moved to 0.27.1)

Not in 0.19.10 (decided item 4: conversion only). It moves to 0.27.1, the developer guide generated for people and LLMs, and is kept here
as its outline: a CI-verified single reference document (`docs/vibe-coding-reference.md`).

Instead of searching through 37 separate MD3 specification pages or 90 token files, vibe coders and LLMs can consult one cheat-sheet containing:
1. Every component exported by `src/ui.tsx` and `theme/ui/`.
2. Its complete TypeScript props interface.
3. Its canonical rendered HTML/CSS classes (root, subparts, variants, states).
4. Its primary customizable CSS custom properties (`--mo-comp-*` and `--mo-sys-*`).
5. A working snippet showing the canonical vibe-coding usage pattern.
