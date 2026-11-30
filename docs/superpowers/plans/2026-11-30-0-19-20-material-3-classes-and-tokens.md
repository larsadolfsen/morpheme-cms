# 0.19.20 Material Design 3 Classes & Tokens Standardization (plan)

**Status**: Ready for release **0.19.20** (owner instruction, 30 Nov 2026: *"plan this in 0.19.20"*).
**Target Branch**: `feature/0.19.20-m3-standardization`, cut from `main` when 0.19.19 is released; PM `/pm 0.19.20`.
**Version**: `0.19.20` set in `package.json`, `package-lock.json`, and `starter/package.json`.
**Goal**: Follow Google Material Design 3 (MD3) 100%, prefixing all classes and tokens with `mo-`, establishing a zero-guesswork standardized system that vibe coders and AI agents can rely on.

---

## 1. Executive Summary & Core Principles

### 1.1 The Vibe-Coder Standard
> *"First user > developers/llms > income... Vibe coders are not developers! This means it must be simple for them."* (Owner, 27 Nov 2026)

When vibe coders or AI assistants look at [m3.material.io](https://m3.material.io), they should not have to learn custom Morpheme dialects (such as calling a standard list "plainlist" or having inverted defaults where `listClass` defaults to segmented). 

Every component, variant, subpart, state, and token must map **1-to-1**:
1. **Tokens**: MD3 token dots become dashes, prefixed with `--mo-` (`md.comp.list.list-item.container.color` → `--mo-comp-list-list-item-container-color`).
2. **Component Roots**: `.mo-<component>` (e.g. `.mo-list`, `.mo-card`, `.mo-button`, `.mo-dialog`).
3. **Subparts**: BEM syntax `.mo-<component>__<part>` (e.g. `.mo-card__actions`, `.mo-list-item__headline`).
4. **Subpart Modifiers / Subclasses**: Controlled via typed props in `theme/ui/` that apply `.mo-is-<variant>` on that subpart (e.g. `actionsAlign="end"` applies `.mo-card__actions.mo-is-end`).
5. **States**: `.mo-is-<state>` (`mo-is-selected`, `mo-is-hovered`, `mo-is-focused`, `mo-is-pressed`, `mo-is-disabled`, `mo-is-dragged`).
6. **Sizes**: `.mo-is-<size>` (`mo-is-xsmall`, `mo-is-small`, `mo-is-medium`, `mo-is-large`, `mo-is-xlarge`) matching M3 height scales.

### 1.2 Zero Backwards Compatibility (Clean Slate)
Owner rule, 30 Nov 2026: *"we do not have to have backwards compatibility. Not yet."*
This fundamentally streamlines the implementation and keeps the surface area minimal:
- **No Deprecation Aliases or Shims**: Never keep transitional aliases like `export const plainListClass = standardListClass` or `designPlain: 'Standard'`. Legacy aliases pollute IDE autocompletion and confuse vibe coders and LLMs.
- **Drop Old Token Aliases in Place**: Remove backward-compatibility fallbacks in CSS (such as `--mo-comp-list-item-two-line-min-height`). Every component and token file only defines and references the canonical M3 name (`--mo-comp-list-list-item-two-line-container-height`).
- **In-Place Hard Migration**: Every call site across `src/`, `theme/`, `lib/`, and `demo/` is migrated directly to the canonical MD3 name in the same batch.
- **Drop Complex AST Tools & Legacy Maps**: Do not build custom AST migration tools or maintain `scripts/m3-names.json` / `scripts/renamed-tokens.json` as backwards-compatibility layers. Instead, migrate files in-place and rely on `check:m3-names`, `check:m3-tokens`, `check:mo-names`, and `check:types` as the sole enforcement gate.
- **Prune Duplicate "Ours" Lists**: Merge and prune `scripts/m3-names.ours.mjs` and `scripts/m3-tokens.ours.mjs` into one minimal `scripts/m3-tokens.ours.mjs`, deleting custom `--mo-comp-*` tokens that duplicate M3 roles or state layers.

---

## 2. Core Architecture: Subparts & The Typed Prop Pattern

### 2.1 Card Action Area & Typed Prop Ergonomics
Component anatomy in MD3 contains clear sub-elements. In Morpheme, subparts already exist (`theme/ui/Card.tsx` and `theme/styles/ui/card.css`), but to provide maximum ergonomics for vibe coders and AI agents, subpart layout modifiers are exposed as **typed props** rather than requiring raw manual class composition:

1. **Subpart Base Class**:
   - Always `.mo-<component>__<part>`.
   - Card Action Area: `.mo-card__actions`
   - Card Media: `.mo-card__media`
   - Card Headline: `.mo-card__headline`
   - Card Subhead: `.mo-card__subhead`
   - Card Supporting Text: `.mo-card__supporting`
   - Card Content: `.mo-card__content`
   - Card Full-Width Divider: `.mo-card__divider` (M3 Divider: separates interactive actions from content)
2. **Consistent Typed Prop API on `Card`**:
   - `actionsAlign?: 'start' | 'end' | 'between' | 'vertical'`
     - `'start'` (default): `.mo-card__actions` (`justify-content: flex-start`)
     - `'end'`: `.mo-card__actions.mo-is-end` (`justify-content: flex-end`)
     - `'between'`: `.mo-card__actions.mo-is-space-between` (`justify-content: space-between`)
     - `'vertical'`: `.mo-card__actions.mo-is-vertical` (`flex-direction: column`)
   - Vibe coders simply write `<Card actions={<Button ... />} actionsAlign="end" />` and the theme handles internal class orchestration.
3. **Children Inside the Subpart**:
   - Elements inside a subpart are standard theme components:
     - Prominent action: `<Button kind="filled">` or `<Button kind="tonal">`
     - Low-emphasis action: `<Button kind="text">`
     - Supplemental action: `<IconButton>`
4. **Token Control**:
   - `--mo-comp-card-action-gap`: space before the action area (16dp).
   - `--mo-comp-card-padding`: card padding, used to compute full-bleed negative margin for dividers.

---

## 3. Master MD3 Catalog (All 37 Components)

Every component implemented in Morpheme CMS links directly to all 4 tabs of the official Material Design 3 specification:

### 3.1 Actions & Controls (8 components)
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
  - Class: `.mo-segmented-button`, `.mo-segmented-button__segment`
  - Tokens: `--mo-comp-outlined-segmented-button-*`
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
  - Class: `.mo-fab`, `.mo-is-small`, `.mo-is-large`, `.mo-is-surface`
  - Tokens: `--mo-comp-fab-*`, `--mo-comp-fab-surface-*`
- **Extended FAB**:
  - [Overview](https://m3.material.io/components/extended-fab/overview) | [Specs](https://m3.material.io/components/extended-fab/specs) | [Guidelines](https://m3.material.io/components/extended-fab/guidelines) | [Accessibility](https://m3.material.io/components/extended-fab/accessibility)
  - Class: `.mo-extended-fab`, `.mo-extended-fab__icon`, `.mo-extended-fab__label`
  - Tokens: `--mo-comp-extended-fab-*`
- **FAB Menu**:
  - [Overview](https://m3.material.io/components/fab-menu/overview) | [Specs](https://m3.material.io/components/fab-menu/specs) | [Guidelines](https://m3.material.io/components/fab-menu/guidelines) | [Accessibility](https://m3.material.io/components/fab-menu/accessibility)
  - Class: `.mo-fab-menu`, `.mo-fab-menu__item`
  - Tokens: `--mo-comp-fab-menu-*`

---

### 3.2 Containment, Surfaces, Lists & Menus (8 components)
- **Cards** (Elevated, Filled, Outlined):
  - [Overview](https://m3.material.io/components/cards/overview) | [Specs](https://m3.material.io/components/cards/specs) | [Guidelines](https://m3.material.io/components/cards/guidelines) | [Accessibility](https://m3.material.io/components/cards/accessibility)
  - Class: `.mo-card`, `.mo-is-elevated`, `.mo-is-filled`, `.mo-is-outlined`, `.mo-card__media`, `.mo-card__actions`
  - Tokens: `--mo-comp-elevated-card-*`, `--mo-comp-filled-card-*`, `--mo-comp-outlined-card-*`
- **Lists** (Standard & Segmented):
  - [Overview](https://m3.material.io/components/lists/overview) | [Specs](https://m3.material.io/components/lists/specs) | [Guidelines](https://m3.material.io/components/lists/guidelines) | [Accessibility](https://m3.material.io/components/lists/accessibility)
  - Class: `.mo-list`, `.mo-is-segmented`, `.mo-list-item`, `.mo-list-item__headline`, `.mo-list-item__supporting-text`, `.mo-list-item__leading-avatar`
  - Tokens: `--mo-comp-list-*`, `--mo-comp-list-list-item-*`
- **Menus**:
  - [Overview](https://m3.material.io/components/menus/overview) | [Specs](https://m3.material.io/components/menus/specs) | [Guidelines](https://m3.material.io/components/menus/guidelines) | [Accessibility](https://m3.material.io/components/menus/accessibility)
  - Class: `.mo-menu`, `.mo-menu-item`, `.mo-menu-divider`
  - Tokens: `--mo-comp-menu-*`, `--mo-comp-menus-*`
- **Carousel**:
  - [Overview](https://m3.material.io/components/carousel/overview) | [Specs](https://m3.material.io/components/carousel/specs) | [Guidelines](https://m3.material.io/components/carousel/guidelines) | [Accessibility](https://m3.material.io/components/carousel/accessibility)
  - Class: `.mo-carousel`, `.mo-carousel__item`, `.mo-carousel__mask`
  - Tokens: `--mo-comp-carousel-*`
- **Dialogs** (Basic & Full-screen):
  - [Overview](https://m3.material.io/components/dialogs/overview) | [Specs](https://m3.material.io/components/dialogs/specs) | [Guidelines](https://m3.material.io/components/dialogs/guidelines) | [Accessibility](https://m3.material.io/components/dialogs/accessibility)
  - Class: `.mo-dialog`, `.mo-is-full-screen`, `.mo-dialog__headline`, `.mo-dialog__content`, `.mo-dialog__actions`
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
- **Top App Bar** (Small, Centered, Medium, Large):
  - [Overview](https://m3.material.io/components/top-app-bar/overview) | [Specs](https://m3.material.io/components/top-app-bar/specs) | [Guidelines](https://m3.material.io/components/top-app-bar/guidelines) | [Accessibility](https://m3.material.io/components/top-app-bar/accessibility)
  - Class: `.mo-top-app-bar`, `.mo-is-small`, `.mo-is-medium`, `.mo-is-large`, `.mo-is-centered`
  - Tokens: `--mo-comp-top-app-bar-*`
- **Navigation Bar**:
  - [Overview](https://m3.material.io/components/navigation-bar/overview) | [Specs](https://m3.material.io/components/navigation-bar/specs) | [Guidelines](https://m3.material.io/components/navigation-bar/guidelines) | [Accessibility](https://m3.material.io/components/navigation-bar/accessibility)
  - Class: `.mo-navigation-bar`, `.mo-navigation-bar__item`, `.mo-navigation-bar__active-indicator`
  - Tokens: `--mo-comp-navigation-bar-*`, `--mo-comp-nav-bar-*`
- **Navigation Drawer**:
  - [Overview](https://m3.material.io/components/navigation-drawer/overview) | [Specs](https://m3.material.io/components/navigation-drawer/specs) | [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines) | [Accessibility](https://m3.material.io/components/navigation-drawer/accessibility)
  - Class: `.mo-navigation-drawer`, `.mo-is-modal`, `.mo-is-standard`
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
  - Tokens: `--mo-comp-slider-*`
- **Switch**:
  - [Overview](https://m3.material.io/components/switch/overview) | [Specs](https://m3.material.io/components/switch/specs) | [Guidelines](https://m3.material.io/components/switch/guidelines) | [Accessibility](https://m3.material.io/components/switch/accessibility)
  - Class: `.mo-switch`, `.mo-switch__track`, `.mo-switch__thumb`, `.mo-switch__icon`
  - Tokens: `--mo-comp-switch-*`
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
  - Tokens: `--mo-comp-linear-progress-indicator-*`, `--mo-comp-progress-indicator-*`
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

1. **Color** ([Overview](https://m3.material.io/styles/color/overview) | [Specs](https://m3.material.io/styles/color/the-color-system/color-roles)):
   - System tokens: `--mo-sys-color-primary`, `on-primary`, `primary-container`, `on-primary-container`, `surface-container-lowest` to `surface-container-highest`, `outline`, `outline-variant`.
2. **Elevation** ([Overview](https://m3.material.io/styles/elevation/overview) | [Specs](https://m3.material.io/styles/elevation/tokens)):
   - System tokens: `--mo-sys-elevation-level0` through `--mo-sys-elevation-level5` (color & shadow).
3. **Icons** ([Overview](https://m3.material.io/styles/icons/overview)):
   - Exclusively Material Symbols via shared `<Icon>` and `<Svg>`.
4. **Motion** ([Overview](https://m3.material.io/styles/motion/overview) | [Specs](https://m3.material.io/styles/motion/easing-and-duration)):
   - System tokens: `--mo-sys-motion-easing-*`, `--mo-sys-motion-duration-*`.
5. **Shape** ([Overview](https://m3.material.io/styles/shape/overview) | [Specs](https://m3.material.io/styles/shape/shape-scale-tokens)):
   - System tokens: `--mo-sys-shape-corner-none` (0), `extra-small` (4dp), `small` (8dp), `medium` (12dp), `large` (16dp), `extra-large` (28dp), `full` (9999px).
6. **Spacing** ([Overview](https://m3.material.io/foundations/layout/grids-spacing/spacing)):
   - Reference tokens: `--mo-ref-space-*` (50, 100, 200, 300, 400...), Grid tokens `--mo-comp-grid-columns`, `--mo-sys-grid-gutter`, `--mo-sys-grid-margin`.
7. **Typography** ([Overview](https://m3.material.io/styles/typography/overview) | [Specs](https://m3.material.io/styles/typography/type-scale-tokens)):
   - System tokens: `--mo-sys-typescale-*` covering 5 roles (`display`, `headline`, `title`, `body`, `label`) across 3 sizes (`large`, `medium`, `small`) for `-size`, `-line-height`, `-weight`, `-tracking`.

---

## 4. Execution Batches (All 37 Components Covered)

Each batch is delivered as a verified pull request into `feature/0.19.20-m3-standardization`. Zero backward-compatibility shims are added; all usages are migrated directly in-place.

| Batch | Title | Components Covered (37 total) | Scope & Key Actions | Verification Gates |
| :--- | :--- | :--- | :--- | :--- |
| **01** | Tooling & Setup (Clean Slate) | — | Cut `feature/0.19.20-m3-standardization`, bump version to `0.19.20`. Drop AST migration scripts. Merge and prune duplicate exception lists (`scripts/m3-names.ours.mjs` + `scripts/m3-tokens.ours.mjs`) into one minimal file, deleting custom tokens duplicating M3 roles. Set up `check:m3-names`, `check:m3-tokens`, `check:mo-names`, `check:types` as sole gates. | `check:source`, `static` |
| **02** | Actions & Buttons | **8 components**:<br>• Buttons<br>• Button Groups<br>• Segmented Buttons<br>• Split Button<br>• Icon Buttons<br>• FAB<br>• Extended FAB<br>• FAB Menu | Standardize classes (`.mo-button`, `.mo-button-group`, `.mo-segmented-button`, `.mo-split-button`, `.mo-icon-button`, `.mo-fab`, `.mo-extended-fab`, `.mo-fab-menu`). Align height tokens with M3 Expressive (32, 40, 56, 96, 136 dp). Migrate all button call sites in-place. | `check:fast`, demo `/blocks/buttons/` |
| **03** | Containment, Surfaces, Lists & Menus | **8 components**:<br>• Cards<br>• Lists<br>• Menus<br>• Carousel<br>• Dialogs<br>• Divider<br>• Bottom Sheets<br>• Side Sheets | Add typed `actionsAlign?: 'start' \| 'end' \| 'between' \| 'vertical'` prop to `Card.tsx`. Delete `plainListClass`, `designPlain`, and list token shims in-place across the repository. Standard list is baseline default; segmented list is `.mo-list.mo-is-segmented`. Full-screen dialog on phone below 600dp. | `check:fast`, demo `/blocks/cards/`, demo `/blocks/lists/` |
| **04** | Navigation & App Bars | **7 components**:<br>• Top App Bar<br>• Navigation Bar<br>• Navigation Drawer<br>• Navigation Rail<br>• Tabs<br>• Toolbars<br>• Search (Bar & View) | Standardize navigation indicators to M3 `--mo-sys-color-secondary-container`. Top App Bar sizes (`.mo-is-small`, `.mo-is-medium`, `.mo-is-large`, `.mo-is-centered`). Tabs variants (`.mo-is-primary`, `.mo-is-secondary`). Docked & floating toolbars. Search Bar and Search View token parity. Resolve active indicator allowances in `scripts/m3-tokens.allow.mjs`. | `check:fast`, editor navigation screens |
| **05** | Selection & Form Inputs | **9 components**:<br>• Text Fields<br>• Checkbox<br>• Radio Button<br>• Switch<br>• Sliders<br>• Date Pickers<br>• Time Pickers<br>• Scroll Fields<br>• Chips | Date Pickers variants (`.mo-is-docked`, `.mo-is-modal`). Switch unselected icon 16dp, selected 24dp. Slider track shape full corner (`--mo-sys-shape-corner-full`), value indicator `inverse-on-surface`. Scroll Fields minimum width scales (`.mo-is-small`, `.mo-is-medium`, `.mo-is-large`). Text field and chip state tokens. Migrate all form call sites in-place. | `check:fast`, editor form controls |
| **06** | Feedback, Communication, Parity & Reference | **5 components**:<br>• Badges<br>• Progress Indicators<br>• Loading Indicator<br>• Snackbar<br>• Tooltips | Progress Indicators roots (`.mo-linear-progress-indicator`, `.mo-circular-progress-indicator`). Zero out `scripts/m3-tokens.allow.mjs` (0 remaining allowances). Generate CI-verified vibe-coding reference (`docs/vibe-coding-reference.md`) listing all 37 components and 7 style foundations, typed props, `.mo-*` classes, and primary tokens. | Full `npm run check` |

---

## 5. The Vibe-Coding Single-File Reference (Batch 06 Deliverable)

To empower vibe coders and AI agents to work with zero guesswork, Batch 06 delivers a CI-verified single reference document (`docs/vibe-coding-reference.md`). 

Instead of searching through 37 separate MD3 specification pages or 90 token files, vibe coders and LLMs can consult one cheat-sheet containing:
1. Every component exported by `src/ui.tsx` and `theme/ui/`.
2. Its complete TypeScript props interface (e.g. `CardProps` with `actionsAlign`).
3. Its canonical rendered HTML/CSS classes (root, subparts, variants, states).
4. Its primary customizable CSS custom properties (`--mo-comp-*` and `--mo-sys-*`).
5. A working snippet showing the canonical vibe-coding usage pattern.
