# 2026-11-30 Material Design 3 Standardization Plan: Classes and Tokens

**Status**: Proposal / Master Plan for aligning 100% of Morpheme CMS classes, tokens, and components with Google Material Design 3 (MD3), prefixed with `mo-`.
**Target Audience**: Vibe coders, developers, and AI agents who need a predictable, 1-to-1 mapping with official MD3 specifications without bespoke terminology or inverted defaults.

---

## 1. Executive Vision & Core Philosophy

### 1.1 The Vibe-Coder Principle
> *"First user > developers/llms > income... Vibe coders are not developers! This means it must be simple for them."* (Owner, 27 Nov 2026)

Vibe coders rely heavily on AI generation and public documentation. If a vibe coder or an LLM looks at [m3.material.io](https://m3.material.io), every concept found in the MD3 specification must map directly to Morpheme CMS:
1. **Predictable Class Naming**: Replace `md-` or bespoke names with `mo-`.
   - MD3 Component `list` → `.mo-list`
   - MD3 Variant `standard` → `.mo-list` (baseline)
   - MD3 Variant `segmented` → `.mo-list.mo-list__segmented`
   - MD3 Sub-part `leading-icon` → `.mo-list-item__leading-icon`
   - MD3 State `selected` → `.mo-is-selected`
2. **Predictable Token Naming**: Convert MD3 token dots to dashes and prefix with `--mo-`.
   - `md.sys.color.primary` → `--mo-sys-color-primary`
   - `md.comp.list.list-item.container.color` → `--mo-comp-list-list-item-container-color`
   - `md.comp.button.filled.container.color` → `--mo-comp-button-filled-container-color`
3. **Zero Bespoke Surprises**:
   - No non-standard aliases as defaults (e.g. calling a standard list "plainlist", or having default `listClass` be segmented instead of standard).
   - No corrupted prefix duplication (e.g. `--mo-comp-list-md-comp-list-...`).

---

## 2. Problem Statement & Audit Findings

The audit of the list component revealed patterns of drift that must be systematically prevented across all components:

| Drift Pattern | Example Found in Audit | Problem for Vibe Coders | Standard MD3 Rule |
| :--- | :--- | :--- | :--- |
| **Bespoke Variant Names** | `plainListClass`, "Plain" design setting | MD3 defines "Standard list" and "Segmented list". A vibe coder searching MD3 docs finds no "plain list". | Use `standardListClass`, `.mo-list`, `t.blocks.list.designStandard = 'Standard'`. |
| **Inverted Defaults** | `listClass = siteListClasses('segmented')` | Standard/baseline list is the default in MD3. Segmented list is the specialized expressive variant. Inverted defaults lead to unexpected rendering. | `listClass = standardListClass`. Segmented lists must be explicitly requested. |
| **Corrupted Token Names** | `--mo-comp-list-md-comp-list-list-item-...` | Prefix duplication breaks token lookup and CSS overrides. | Strictly sanitize names to `--mo-comp-<component>-<part>-<property>`. |
| **Bespoke Component Classes** | Screen-specific or ad-hoc custom markup | Fragmented styling across screens that bypasses theme tokens. | All controls must use theme components via `src/ui.tsx` / `theme/ui/`. |

---

## 3. The Morpheme Standard Naming Architecture

### 3.1 CSS Class Pattern (`docs/class-names.md`)
Every class starts with `mo-`:

- **Component Root**: `.mo-<component>` (e.g., `.mo-list`, `.mo-card`, `.mo-button`, `.mo-dialog`, `.mo-menu`)
- **Component Part**: `.mo-<component>__<part>` (e.g., `.mo-list-item__headline`, `.mo-card__media`, `.mo-top-app-bar__title`)
- **Variant / Kind**: `.mo-<component>__<variant>` or `.mo-is-<kind>` on root (e.g., `.mo-button.mo-is-elevated`, `.mo-list.mo-list__segmented`)
- **State**: `.mo-is-<state>` (e.g., `.mo-is-selected`, `.mo-is-hovered`, `.mo-is-focused`, `.mo-is-pressed`, `.mo-is-disabled`, `.mo-is-dragged`)
- **Hold / Content Property**: `.mo-has-<property>` (e.g., `.mo-card.mo-has-media`, `.mo-list-item.mo-has-leading-avatar`)
- **Size**: `.mo-is-<size>` (`mo-is-xsmall`, `mo-is-small`, `mo-is-medium`, `mo-is-large`, `mo-is-xlarge`) matching M3 height scales.

### 3.2 Token Pattern (`docs/css-tokens.md`)
Every custom property follows MD3 1-to-1:

- **Reference Tokens**: `--mo-ref-palette-<hue>-<tone>`, `--mo-ref-typeface-<name>` (from `md.ref.*`)
- **System Tokens**: `--mo-sys-<category>-<name>` (from `md.sys.*`, e.g., `--mo-sys-color-surface-container`, `--mo-sys-shape-corner-medium`, `--mo-sys-elevation-level1`)
- **Component Tokens**: `--mo-comp-<component>-<part>-<property>` (from `md.comp.*`, e.g., `--mo-comp-list-list-item-two-line-container-height`)
- **CMS Extensions ("Ours")**: Values MD3 does not specify (e.g. density, composite elevation shadow rules) are formatted in the exact same pattern and documented in `scripts/m3-tokens.ours.mjs`.

### 3.3 Subparts & Modifiers: The Card Action Area Pattern
To prevent arbitrary nested classes and maintain consistency for vibe coders, component subparts (such as the action area in a card) follow strict BEM + state rules:

1. **Subpart Class**:
   - Always `.mo-<component>__<part>`.
   - Card Action Area: `.mo-card__actions`
   - Card Media: `.mo-card__media`
   - Card Headline: `.mo-card__headline`
   - Card Supporting Text: `.mo-card__supporting`
   - Card Divider: `.mo-card__divider` (separating content from action area)
2. **Subpart Modifiers & Layout Variants**:
   - Layout variations on a subpart use `.mo-is-<variant>` on that subpart:
     - End / trailing alignment: `.mo-card__actions.mo-is-end` (`justify-content: flex-end;`)
     - Space-between alignment: `.mo-card__actions.mo-is-space-between` (`justify-content: space-between;`)
     - Vertical stacked actions (for mobile/compact cards): `.mo-card__actions.mo-is-vertical` (`flex-direction: column;`)
3. **Children Inside Subparts**:
   - Elements inside a subpart are standard theme components, never bespoke sub-buttons:
     - Primary actions: `<Button kind="filled">` (`.mo-button.mo-is-filled`) or `<Button kind="tonal">` (`.mo-button.mo-is-tonal`)
     - Low-emphasis actions: `<Button kind="text">` (`.mo-button.mo-is-text`)
     - Supplementary actions: `<IconButton>` (`.mo-icon-button`)
4. **Token Control**:
   - Tokens controlling subparts follow M3 anatomy:
     - `--mo-comp-card-action-gap` (spacing before the action area)
     - `--mo-comp-card-padding` (inherited horizontal padding or divider full-bleed offset)

---

## 4. Master MD3 Component Catalog & Specification Links

Every component in Morpheme CMS must link directly to all 4 tabs of the official Material Design 3 specification. Developer and QA sessions must verify against these URLs using real browser inspection (Playwright).

### 4.1 Actions & Controls

| Component | Class Pattern | Token Prefix | M3 Specification Links |
| :--- | :--- | :--- | :--- |
| **Buttons** | `.mo-button`<br>`.mo-is-elevated`<br>`.mo-is-filled`<br>`.mo-is-tonal`<br>`.mo-is-outlined`<br>`.mo-is-text` | `--mo-comp-button-*`<br>`--mo-comp-elevated-button-*`<br>`--mo-comp-filled-button-*`<br>`--mo-comp-outlined-button-*`<br>`--mo-comp-text-button-*` | • [Overview](https://m3.material.io/components/buttons/overview)<br>• [Specs](https://m3.material.io/components/buttons/specs)<br>• [Guidelines](https://m3.material.io/components/buttons/guidelines)<br>• [Accessibility](https://m3.material.io/components/buttons/accessibility) |
| **Button Groups** | `.mo-button-group`<br>`.mo-is-connected` | `--mo-comp-button-group-*` | • [Overview](https://m3.material.io/components/button-groups/overview)<br>• [Specs](https://m3.material.io/components/button-groups/specs)<br>• [Guidelines](https://m3.material.io/components/button-groups/guidelines)<br>• [Accessibility](https://m3.material.io/components/button-groups/accessibility) |
| **Segmented Buttons** | `.mo-segmented-button`<br>`.mo-segmented-button__segment` | `--mo-comp-outlined-segmented-button-*` | • [Overview](https://m3.material.io/components/segmented-buttons/overview)<br>• [Specs](https://m3.material.io/components/segmented-buttons/specs)<br>• [Guidelines](https://m3.material.io/components/segmented-buttons/guidelines)<br>• [Accessibility](https://m3.material.io/components/segmented-buttons/accessibility) |
| **Split Button** | `.mo-split-button`<br>`.mo-split-button__leading`<br>`.mo-split-button__trailing` | `--mo-comp-split-button-*` | • [Overview](https://m3.material.io/components/split-button/overview)<br>• [Specs](https://m3.material.io/components/split-button/specs)<br>• [Guidelines](https://m3.material.io/components/split-button/guidelines)<br>• [Accessibility](https://m3.material.io/components/split-button/accessibility) |
| **Icon Buttons** | `.mo-icon-button`<br>`.mo-is-standard`<br>`.mo-is-filled`<br>`.mo-is-tonal`<br>`.mo-is-outlined` | `--mo-comp-icon-button-*`<br>`--mo-comp-outlined-icon-button-*` | • [Overview](https://m3.material.io/components/icon-buttons/overview)<br>• [Specs](https://m3.material.io/components/icon-buttons/specs)<br>• [Guidelines](https://m3.material.io/components/icon-buttons/guidelines)<br>• [Accessibility](https://m3.material.io/components/icon-buttons/accessibility) |
| **Floating Action Button (FAB)** | `.mo-fab`<br>`.mo-fab--small`<br>`.mo-fab--large`<br>`.mo-fab--surface` | `--mo-comp-fab-*`<br>`--mo-comp-fab-surface-*` | • [Overview](https://m3.material.io/components/floating-action-button/overview)<br>• [Specs](https://m3.material.io/components/floating-action-button/specs)<br>• [Guidelines](https://m3.material.io/components/floating-action-button/guidelines)<br>• [Accessibility](https://m3.material.io/components/floating-action-button/accessibility) |
| **Extended FAB** | `.mo-extended-fab`<br>`.mo-extended-fab__icon`<br>`.mo-extended-fab__label` | `--mo-comp-extended-fab-*` | • [Overview](https://m3.material.io/components/extended-fab/overview)<br>• [Specs](https://m3.material.io/components/extended-fab/specs)<br>• [Guidelines](https://m3.material.io/components/extended-fab/guidelines)<br>• [Accessibility](https://m3.material.io/components/extended-fab/accessibility) |
| **FAB Menu** | `.mo-fab-menu`<br>`.mo-fab-menu__item` | `--mo-comp-fab-menu-*` | • [Overview](https://m3.material.io/components/fab-menu/overview)<br>• [Specs](https://m3.material.io/components/fab-menu/specs)<br>• [Guidelines](https://m3.material.io/components/fab-menu/guidelines)<br>• [Accessibility](https://m3.material.io/components/fab-menu/accessibility) |

---

### 4.2 Selection & Inputs

| Component | Class Pattern | Token Prefix | M3 Specification Links |
| :--- | :--- | :--- | :--- |
| **Checkbox** | `.mo-checkbox`<br>`.mo-checkbox__input` | `--mo-comp-checkbox-*` | • [Overview](https://m3.material.io/components/checkbox/overview)<br>• [Specs](https://m3.material.io/components/checkbox/specs)<br>• [Guidelines](https://m3.material.io/components/checkbox/guidelines)<br>• [Accessibility](https://m3.material.io/components/checkbox/accessibility) |
| **Chips** (Assist, Filter, Input, Suggestion) | `.mo-chip`<br>`.mo-chip-set`<br>`.mo-is-assist`<br>`.mo-is-filter`<br>`.mo-is-input`<br>`.mo-is-suggestion` | `--mo-comp-assist-chip-*`<br>`--mo-comp-filter-chip-*`<br>`--mo-comp-input-chip-*`<br>`--mo-comp-suggestion-chip-*` | • [Overview](https://m3.material.io/components/chips/overview)<br>• [Specs](https://m3.material.io/components/chips/specs)<br>• [Guidelines](https://m3.material.io/components/chips/guidelines)<br>• [Accessibility](https://m3.material.io/components/chips/accessibility) |
| **Date Pickers** (Docked & Modal) | `.mo-date-picker`<br>`.mo-date-picker__docked`<br>`.mo-date-picker__modal` | `--mo-comp-date-picker-*`<br>`--mo-comp-date-picker-docked-*`<br>`--mo-comp-date-picker-modal-*` | • [Overview](https://m3.material.io/components/date-pickers/overview)<br>• [Specs](https://m3.material.io/components/date-pickers/specs)<br>• [Guidelines](https://m3.material.io/components/date-pickers/guidelines)<br>• [Accessibility](https://m3.material.io/components/date-pickers/accessibility) |
| **Radio Button** | `.mo-radio-button`<br>`.mo-radio-group` | `--mo-comp-radio-button-*` | • [Overview](https://m3.material.io/components/radio-button/overview)<br>• [Specs](https://m3.material.io/components/radio-button/specs)<br>• [Guidelines](https://m3.material.io/components/radio-button/guidelines)<br>• [Accessibility](https://m3.material.io/components/radio-button/accessibility) |
| **Sliders** (Continuous & Discrete) | `.mo-slider`<br>`.mo-slider__track`<br>`.mo-slider__thumb`<br>`.mo-slider__indicator` | `--mo-comp-slider-*` | • [Overview](https://m3.material.io/components/sliders/overview)<br>• [Specs](https://m3.material.io/components/sliders/specs)<br>• [Guidelines](https://m3.material.io/components/sliders/guidelines)<br>• [Accessibility](https://m3.material.io/components/sliders/accessibility) |
| **Switch** | `.mo-switch`<br>`.mo-switch__track`<br>`.mo-switch__thumb`<br>`.mo-switch__icon` | `--mo-comp-switch-*` | • [Overview](https://m3.material.io/components/switch/overview)<br>• [Specs](https://m3.material.io/components/switch/specs)<br>• [Guidelines](https://m3.material.io/components/switch/guidelines)<br>• [Accessibility](https://m3.material.io/components/switch/accessibility) |
| **Text Fields** (Filled & Outlined) | `.mo-text-field`<br>`.mo-is-filled`<br>`.mo-is-outlined`<br>`.mo-text-field__leading-icon`<br>`.mo-text-field__trailing-icon` | `--mo-comp-filled-text-field-*`<br>`--mo-comp-outlined-text-field-*` | • [Overview](https://m3.material.io/components/text-fields/overview)<br>• [Specs](https://m3.material.io/components/text-fields/specs)<br>• [Guidelines](https://m3.material.io/components/text-fields/guidelines)<br>• [Accessibility](https://m3.material.io/components/text-fields/accessibility) |
| **Time Pickers** (Dial & Input) | `.mo-time-picker`<br>`.mo-time-input` | `--mo-comp-time-picker-*`<br>`--mo-comp-time-input-*` | • [Overview](https://m3.material.io/components/time-pickers/overview)<br>• [Specs](https://m3.material.io/components/time-pickers/specs)<br>• [Guidelines](https://m3.material.io/components/time-pickers/guidelines)<br>• [Accessibility](https://m3.material.io/components/time-pickers/accessibility) |

---

### 4.3 Lists, Menus & Containment

| Component | Class Pattern | Token Prefix | M3 Specification Links |
| :--- | :--- | :--- | :--- |
| **Lists** (Standard & Segmented) | `.mo-list`<br>`.mo-list__segmented`<br>`.mo-list-item`<br>`.mo-list-item__headline`<br>`.mo-list-item__supporting-text`<br>`.mo-list-item__leading-avatar`<br>`.mo-list-item__trailing-supporting-text` | `--mo-comp-list-*`<br>`--mo-comp-list-list-item-*` | • [Overview](https://m3.material.io/components/lists/overview)<br>• [Specs](https://m3.material.io/components/lists/specs)<br>• [Guidelines](https://m3.material.io/components/lists/guidelines)<br>• [Accessibility](https://m3.material.io/components/lists/accessibility) |
| **Menus** | `.mo-menu`<br>`.mo-menu-item`<br>`.mo-menu-divider` | `--mo-comp-menu-*`<br>`--mo-comp-menus-*` | • [Overview](https://m3.material.io/components/menus/overview)<br>• [Specs](https://m3.material.io/components/menus/specs)<br>• [Guidelines](https://m3.material.io/components/menus/guidelines)<br>• [Accessibility](https://m3.material.io/components/menus/accessibility) |
| **Cards** (Elevated, Filled, Outlined) | `.mo-card`<br>`.mo-is-elevated`<br>`.mo-is-filled`<br>`.mo-is-outlined`<br>`.mo-card__media` | `--mo-comp-elevated-card-*`<br>`--mo-comp-filled-card-*`<br>`--mo-comp-outlined-card-*` | • [Overview](https://m3.material.io/components/cards/overview)<br>• [Specs](https://m3.material.io/components/cards/specs)<br>• [Guidelines](https://m3.material.io/components/cards/guidelines)<br>• [Accessibility](https://m3.material.io/components/cards/accessibility) |
| **Carousel** | `.mo-carousel`<br>`.mo-carousel__item`<br>`.mo-carousel__mask` | `--mo-comp-carousel-*` | • [Overview](https://m3.material.io/components/carousel/overview)<br>• [Specs](https://m3.material.io/components/carousel/specs)<br>• [Guidelines](https://m3.material.io/components/carousel/guidelines)<br>• [Accessibility](https://m3.material.io/components/carousel/accessibility) |
| **Dialogs** (Basic & Full-screen) | `.mo-dialog`<br>`.mo-is-full-screen`<br>`.mo-dialog__headline`<br>`.mo-dialog__content`<br>`.mo-dialog__actions` | `--mo-comp-dialog-*` | • [Overview](https://m3.material.io/components/dialogs/overview)<br>• [Specs](https://m3.material.io/components/dialogs/specs)<br>• [Guidelines](https://m3.material.io/components/dialogs/guidelines)<br>• [Accessibility](https://m3.material.io/components/dialogs/accessibility) |
| **Divider** | `.mo-divider` | `--mo-comp-divider-*` | • [Overview](https://m3.material.io/components/divider/overview)<br>• [Specs](https://m3.material.io/components/divider/specs)<br>• [Guidelines](https://m3.material.io/components/divider/guidelines)<br>• [Accessibility](https://m3.material.io/components/divider/accessibility) |
| **Sheets: Bottom** | `.mo-bottom-sheet`<br>`.mo-bottom-sheet__drag-handle`<br>`.mo-bottom-sheet__content` | `--mo-comp-sheet-bottom-*` | • [Overview](https://m3.material.io/components/bottom-sheets/overview)<br>• [Specs](https://m3.material.io/components/bottom-sheets/specs)<br>• [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines)<br>• [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) |
| **Sheets: Side** | `.mo-side-sheet`<br>`.mo-is-docked`<br>`.mo-is-modal` | `--mo-comp-sheet-side-*` | • [Overview](https://m3.material.io/components/side-sheets/overview)<br>• [Specs](https://m3.material.io/components/side-sheets/specs)<br>• [Guidelines](https://m3.material.io/components/side-sheets/guidelines)<br>• [Accessibility](https://m3.material.io/components/side-sheets/accessibility) |

---

### 4.4 Navigation & App Bars

| Component | Class Pattern | Token Prefix | M3 Specification Links |
| :--- | :--- | :--- | :--- |
| **Top App Bar** (Small, Centered, Medium, Large) | `.mo-top-app-bar`<br>`.mo-top-app-bar__small`<br>`.mo-top-app-bar__centered`<br>`.mo-top-app-bar__medium`<br>`.mo-top-app-bar__large`<br>`.mo-top-app-bar__title` | `--mo-comp-top-app-bar-*`<br>`--mo-comp-top-app-bar-small-*`<br>`--mo-comp-top-app-bar-medium-*`<br>`--mo-comp-top-app-bar-large-*` | • [Overview](https://m3.material.io/components/top-app-bar/overview)<br>• [Specs](https://m3.material.io/components/top-app-bar/specs)<br>• [Guidelines](https://m3.material.io/components/top-app-bar/guidelines)<br>• [Accessibility](https://m3.material.io/components/top-app-bar/accessibility) |
| **Navigation Bar** | `.mo-navigation-bar`<br>`.mo-navigation-bar__item`<br>`.mo-navigation-bar__active-indicator`<br>`.mo-navigation-bar__label` | `--mo-comp-navigation-bar-*`<br>`--mo-comp-nav-bar-*` | • [Overview](https://m3.material.io/components/navigation-bar/overview)<br>• [Specs](https://m3.material.io/components/navigation-bar/specs)<br>• [Guidelines](https://m3.material.io/components/navigation-bar/guidelines)<br>• [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) |
| **Navigation Drawer** | `.mo-navigation-drawer`<br>`.mo-is-modal`<br>`.mo-is-standard` | `--mo-comp-navigation-drawer-*` | • [Overview](https://m3.material.io/components/navigation-drawer/overview)<br>• [Specs](https://m3.material.io/components/navigation-drawer/specs)<br>• [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines)<br>• [Accessibility](https://m3.material.io/components/navigation-drawer/accessibility) |
| **Navigation Rail** | `.mo-navigation-rail`<br>`.mo-is-collapsed`<br>`.mo-is-expanded` | `--mo-comp-navigation-rail-*`<br>`--mo-comp-nav-rail-*` | • [Overview](https://m3.material.io/components/navigation-rail/overview)<br>• [Specs](https://m3.material.io/components/navigation-rail/specs)<br>• [Guidelines](https://m3.material.io/components/navigation-rail/guidelines)<br>• [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) |
| **Tabs** (Primary & Secondary) | `.mo-tabs`<br>`.mo-tabs__primary`<br>`.mo-tabs__secondary`<br>`.mo-tabs__tab`<br>`.mo-tabs__active-indicator` | `--mo-comp-primary-navigation-tab-*`<br>`--mo-comp-secondary-navigation-tab-*` | • [Overview](https://m3.material.io/components/tabs/overview)<br>• [Specs](https://m3.material.io/components/tabs/specs)<br>• [Guidelines](https://m3.material.io/components/tabs/guidelines)<br>• [Accessibility](https://m3.material.io/components/tabs/accessibility) |
| **Toolbars** (Standard & Vibrant, Docked & Floating) | `.mo-toolbar`<br>`.mo-is-docked`<br>`.mo-is-floating` | `--mo-comp-toolbar-*`<br>`--mo-comp-toolbar-docked-*`<br>`--mo-comp-toolbar-floating-*` | • [Overview](https://m3.material.io/components/toolbars/overview)<br>• [Specs](https://m3.material.io/components/toolbars/specs)<br>• [Guidelines](https://m3.material.io/components/toolbars/guidelines)<br>• [Accessibility](https://m3.material.io/components/toolbars/accessibility) |
| **Search** (Search Bar & Search View) | `.mo-search-bar`<br>`.mo-search-view`<br>`.mo-search-bar__leading-icon`<br>`.mo-search-view__header` | `--mo-comp-search-bar-*`<br>`--mo-comp-search-view-*` | • [Overview](https://m3.material.io/components/search/overview)<br>• [Specs](https://m3.material.io/components/search/specs)<br>• [Guidelines](https://m3.material.io/components/search/guidelines)<br>• [Accessibility](https://m3.material.io/components/search/accessibility) |

---

### 4.5 Communication & Feedback

| Component | Class Pattern | Token Prefix | M3 Specification Links |
| :--- | :--- | :--- | :--- |
| **Badges** (Dot & Count) | `.mo-badge`<br>`.mo-is-count` | `--mo-comp-badge-*` | • [Overview](https://m3.material.io/components/badges/overview)<br>• [Specs](https://m3.material.io/components/badges/specs)<br>• [Guidelines](https://m3.material.io/components/badges/guidelines)<br>• [Accessibility](https://m3.material.io/components/badges/accessibility) |
| **Progress Indicators** (Linear & Circular) | `.mo-progress-indicator`<br>`.mo-is-linear`<br>`.mo-is-circular`<br>`.mo-progress-indicator__track`<br>`.mo-progress-indicator__active-indicator` | `--mo-comp-linear-progress-indicator-*`<br>`--mo-comp-progress-indicator-*` | • [Overview](https://m3.material.io/components/progress-indicators/overview)<br>• [Specs](https://m3.material.io/components/progress-indicators/specs)<br>• [Guidelines](https://m3.material.io/components/progress-indicators/guidelines)<br>• [Accessibility](https://m3.material.io/components/progress-indicators/accessibility) |
| **Loading Indicator** | `.mo-loading-indicator` | `--mo-comp-loading-indicator-*` | • [Overview](https://m3.material.io/components/loading-indicator/overview)<br>• [Specs](https://m3.material.io/components/loading-indicator/specs)<br>• [Guidelines](https://m3.material.io/components/loading-indicator/guidelines)<br>• [Accessibility](https://m3.material.io/components/loading-indicator/accessibility) |
| **Snackbar** | `.mo-snackbar`<br>`.mo-snackbar__label`<br>`.mo-snackbar__action` | `--mo-comp-snackbar-*` | • [Overview](https://m3.material.io/components/snackbar/overview)<br>• [Specs](https://m3.material.io/components/snackbar/specs)<br>• [Guidelines](https://m3.material.io/components/snackbar/guidelines)<br>• [Accessibility](https://m3.material.io/components/snackbar/accessibility) |
| **Tooltips** (Plain & Rich) | `.mo-tooltip`<br>`.mo-is-plain`<br>`.mo-is-rich`<br>`.mo-tooltip__subhead`<br>`.mo-tooltip__supporting-text` | `--mo-comp-plain-tooltip-*`<br>`--mo-comp-rich-tooltip-*` | • [Overview](https://m3.material.io/components/tooltips/overview)<br>• [Specs](https://m3.material.io/components/tooltips/specs)<br>• [Guidelines](https://m3.material.io/components/tooltips/guidelines)<br>• [Accessibility](https://m3.material.io/components/tooltips/accessibility) |

---

### 4.6 Foundations (System Tokens & Scales)

| System Domain | Token Prefix | M3 Foundations Links |
| :--- | :--- | :--- |
| **Color System** | `--mo-sys-color-*` (e.g., `primary`, `on-primary`, `primary-container`, `on-primary-container`, `surface-container-lowest` to `surface-container-highest`) | • [Color Overview](https://m3.material.io/styles/color/overview)<br>• [Color Specs](https://m3.material.io/styles/color/the-color-system/color-roles) |
| **Typography** | `--mo-sys-typescale-*` (`display-large/medium/small`, `headline-*`, `title-*`, `body-*`, `label-*`) | • [Typography Overview](https://m3.material.io/styles/typography/overview)<br>• [Type Specs](https://m3.material.io/styles/typography/type-scale-tokens) |
| **Elevation & Surface Levels** | `--mo-sys-elevation-level0` to `level5`<br>`--mo-sys-elevation-level*-color`<br>`--mo-sys-elevation-level*-shadow` | • [Elevation Overview](https://m3.material.io/styles/elevation/overview)<br>• [Elevation Specs](https://m3.material.io/styles/elevation/tokens) |
| **Shape** | `--mo-sys-shape-corner-*` (`none`, `extra-small`, `small`, `medium`, `large`, `extra-large`, `full`) | • [Shape Overview](https://m3.material.io/styles/shape/overview)<br>• [Shape Specs](https://m3.material.io/styles/shape/shape-scale-tokens) |
| **Motion** | `--mo-sys-motion-easing-*`, `--mo-sys-motion-duration-*` | • [Motion Overview](https://m3.material.io/styles/motion/overview)<br>• [Motion Specs](https://m3.material.io/styles/motion/easing-and-duration) |
| **Layout Grids** | `--mo-comp-grid-columns`, `--mo-sys-grid-gutter`, `--mo-sys-grid-margin` | • [Grid System](https://m3.material.io/foundations/layout/grids-spacing/grids) |

---

## 5. Implementation Roadmap: 6 Clean Batches

To ensure zero regressions, clean test gates, and easy review, the standardization is divided into 6 focused batches following the repository's feature flow:

```mermaid
flowchart TD
    B1["Batch 1: Audit & Renaming Maps<br/>(scripts/m3-names.json & AST tools)"] --> B2["Batch 2: Actions & Buttons<br/>(Buttons, Split, Segmented, FABs)"]
    B2 --> B3["Batch 3: Containment & Sheets<br/>(Cards, Dialogs, Side/Bottom Sheets)"]
    B3 --> B4["Batch 4: Navigation & Bars<br/>(App Bar, Nav Bar, Rail, Drawer, Tabs)"]
    B4 --> B5["Batch 5: Inputs & Selection<br/>(Fields, Checkbox, Radio, Switch, Slider)"]
    B5 --> B6["Batch 6: Feedback & Verification<br/>(Badges, Progress, Snackbars, Tooltips)"]
```

### Batch 1: Automated Audit, Registry, and Map Update
- Update `scripts/m3-names.json` to cover all class names and token mappings.
- Enhance `scripts/check-m3-tokens.mjs` to check both token presence and class naming consistency against MD3 component specifications.
- Create automated AST migration helper (`scripts/migrate-m3-names.mjs`) to automate safe replacements in TSX/CSS.

### Batch 2: Actions & Buttons
- **Components**: `Button`, `SplitButton`, `ButtonGroup`, `SegmentedButtons`, `IconButton`, `Fab`, `ExtendedFab`, `FabMenu`.
- **Target**: Align all button classes with `.mo-button`, `.mo-is-elevated`, `.mo-is-filled`, `.mo-is-tonal`, `.mo-is-outlined`, `.mo-is-text`.
- **Sizes**: Verify height tokens against MD3 Expressive (`xsmall` = 32dp, `small` = 40dp, `medium` = 56dp, `large` = 96dp, `xlarge` = 136dp).

### Batch 3: Containment & Surfaces
- **Components**: `Card`, `Dialog`, `BottomSheet`, `SideSheet`, `Divider`, `Carousel`.
- **Target**: Ensure `Card` variants match M3 (`.mo-card.mo-is-elevated`, `.mo-card.mo-is-filled`, `.mo-card.mo-is-outlined`).
- **Full-screen Dialog**: Confirm phone dialog behavior below 600dp matches M3 full-screen dialog specification.

### Batch 4: Navigation & App Bars
- **Components**: `TopAppBar`, `NavigationBar`, `NavigationRail`, `NavigationDrawer`, `Tabs`, `Toolbar`, `Search`.
- **Target**: Clear remaining allowances in `scripts/m3-tokens.allow.mjs` (e.g. `--mo-comp-navigation-rail-active-indicator-color`, `--mo-comp-nav-bar-item-active-indicator-color`).

### Batch 5: Form Inputs & Selection
- **Components**: `TextField`, `TextArea`, `Checkbox`, `RadioButton`, `Switch`, `Slider`, `DatePicker`, `TimePicker`, `Chip`.
- **Target**: Fix switch icon sizes (16dp unselected, 24dp selected as per MD3 spec), slider track/label tokens, and input chip states.

### Batch 6: Communication, Feedback & Final CI Enforcement
- **Components**: `Badge`, `ProgressIndicator`, `LoadingIndicator`, `Snackbar`, `Tooltip`.
- **Target**: Empty out `scripts/m3-tokens.allow.mjs` (down to 0 non-standard allowances).
- **CI Enforcement**: Make `npm run check:m3-tokens` enforce 100% token parity and class naming rules in `check:source`.

---

## 6. Rules for Vibe Coders & Developers

1. **Check the M3 Catalog First**: Before adding any custom markup or styling, check section 4 above. If MD3 has a component, use that component via `src/ui.tsx`.
2. **Never Create Bespoke Aliases**: Standard lists are `standardListClass` / `.mo-list`, not "plainlist". Segmented buttons are `segmented`, not custom pills.
3. **Inspect Real M3 Pages with Playwright**: Read all 4 tabs (Overview, Specs, Guidelines, Accessibility) when modifying or verifying a component's styling.
4. **All Classes & Custom Properties Start With `mo-`**: No raw Tailwind utility classes or unprefixed CSS variables.
