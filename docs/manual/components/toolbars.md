# Toolbars

A toolbar is a row of actions, docked across the window or floating over the content. The CMS's parts are `Toolbar` (the theme's, docked or floating, standard or vibrant) and, in the editor, `Toolbar` and `ToolbarButton` in `src/ui.tsx`, which draw the page and post editor's text bar.

## Overview

- Material 3 Expressive replaces the bottom app bar with two toolbars. The bottom app bar is baseline M3 and not recommended [M3: toolbars/overview; /specs, Variants]. The order of priority therefore puts toolbars at level 1, M3 Expressive [CLAUDE.md, *The order of priority*].
- A docked toolbar holds global actions and spans the full width with straight corners. A floating toolbar holds contextual actions for the content in view and floats above it [M3: toolbars/guidelines].
- A toolbar is standard (low emphasis) or vibrant (high emphasis, which can signal a temporary mode such as edit mode). A floating toolbar is horizontal or vertical and can be paired with a FAB [M3: toolbars/specs, Configurations; /guidelines].
- A toolbar holds buttons, icon buttons and text fields. Do not show it with a navigation bar [M3: toolbars/overview; /guidelines].

## Specs

| Part | Standard | Vibrant | Source |
| :--- | :--- | :--- | :--- |
| Container colour | `surface-container` | `primary-container` | M3: toolbars/specs, Color |
| Filled button | `primary`, `on-primary` | `primary`, `on-primary` | M3: toolbars/specs, Color |
| Toggle tonal button | `secondary-container`, `on-secondary-container` | `surface-container`, `on-surface` | M3: toolbars/specs, Color |
| Standard button | `primary` | `on-primary-container` | M3: toolbars/specs, Color |
| State layers of a selected toggle | hover 0.08, focus 0.10, pressed 0.10 | same | `docs/m3-tokens/md.comp.toolbar.standard.json`, `md.comp.toolbar.vibrant.json` |

- Every toolbar is 64dp high with its items centre-aligned, equal padding between items and at least 16dp of padding outside [M3: toolbars/specs, Measurements]. A target of 48 by 48dp holds every element [M3: toolbars/guidelines].
- A docked toolbar: container shape none, 16dp leading and trailing space, 4dp minimum and 32dp maximum spacing between items, no elevation [`docs/m3-tokens/md.comp.toolbar.docked.json`; M3: toolbars/overview, Differences from M2 "Elevation: No shadow"].
- A floating toolbar: full corners, level 3 elevation, 8dp leading and trailing space, 4dp between items, 16dp external padding (horizontal margin 16dp, vertical 24dp). A paired FAB is 56dp with 8dp between it and the toolbar [`docs/m3-tokens/md.comp.toolbar.floating.json`, `md.comp.toolbar.floating.fab.json`; M3: toolbars/guidelines, Layout].
- CMS parts: `Toolbar` in `theme/ui/Toolbar.tsx` (`@theme/ui/Toolbar`; `SiteToolbar` in `src/themeUi.ts`), `toolbarClass(kind, color, vertical, expanded, primary)`, `toolbarWithFabClass` and `theme/ui/toolbar.script.ts` (arrow keys move between the actions; one stop for Tab). Props: `label` (required), `kind` (`docked` default, or `floating`), `color` (`standard` default, or `vibrant`), `vertical` (floating only), `fab`, `primary` (docked only: the primary action in the middle slot, a filled square `IconButton`), `expanded`, `className`.
- Classes (`theme/styles/ui/toolbar.css`): `mo-toolbar`, `mo-is-docked`, `mo-is-floating`, `mo-is-standard`, `mo-is-vibrant`, `mo-is-vertical`, `mo-is-with-primary`, `mo-is-with-fab`, `mo-is-with-fab-vertical`, `mo-is-collapsed`. The element has `role="toolbar"` and `aria-label`.
- Tokens: `--mo-comp-toolbar-gap`, `-fab-gap`, `-docked-padding-block`, `-docked-padding-inline`, `-docked-backdrop`, `-docked-container-color`, `-standard-text`, `-vibrant-surface`, `-vibrant-text`, `-floating-padding`, `-floating-container-shape`, `-floating-line`, `-floating-shadow`. Material declares the docked container (`surface-container`), no backdrop, no line and the full floating shape in `theme/styles/tokens/material/comp/toolbar.css`; `theme/styles/tokens/ui/comp/toolbar.css` sets the vibrant toolbar's divider and floating line to transparent.
- A toggle icon button (`aria-pressed`) on a toolbar takes the selected colours of the table, with the state layers above; an unselected one rests as a standard icon button in the toolbar's text colour.
- A floating toolbar paired with a FAB collapses into it (`expanded` false): the toolbar scales to 0.6 and fades towards the FAB, and the toolbar takes no input; reduced motion removes the movement.
- M3's text omits the state-layer opacities and the FAB's size; they are M3's token values as declared in the five `docs/m3-tokens/md.comp.toolbar.*.json` files. The measurement pictures are not in the text.

## Guidelines

- Emphasise one action only. Avoid square icon buttons in floating toolbars; a docked toolbar may use a square button for its primary action [M3: toolbars/guidelines].
- Place a docked toolbar at the bottom of the window only. Do not use more than one toolbar on a compact window [M3: toolbars/guidelines, Layout].
- Space the items of a docked toolbar evenly on compact and centre them or the key action on medium and larger [M3: toolbars/guidelines, Layout].
- Show a floating toolbar completely; what does not fit goes in an overflow menu in the trailing slot [M3: toolbars/guidelines].
- On the site `Toolbar` is the page's action bar at the bottom of a phone. An app uses `@theme/ui/Toolbar` only and never draws its own bar (`docs/app-contract.md`).
- In the editor use `Toolbar` for the page and post editor's text bar and `ToolbarButton` for each tool. `ToolbarButton` is the theme's icon button with a plain tooltip from `label` (`shortcutKey` adds the key); with `menu` it is a text button with a small arrow that opens a `Menu`, with `popup` it is the bar's `⋮`, with `text` it is a labelled text button of an exact width, and with `count` it is the block selection's count with a cross. A tool that does not apply is `disabled` with `reason`, which is its `aria-description` and `title`.
- The text bar is the docked toolbar at 64dp with the theme's small icon buttons (40dp container, 24dp icon, 48dp target, 8dp apart); `TOOL_WIDTH` and `BUTTON` in `src/textBar.mjs` hold the 48dp pitch, and a theme with another button size is measured by the bar [`docs/material-deviations.md`, EB4 to EB6 ended 27 Nov 2026; owner, 26 Nov 2026: "Everything in the editor should follow md3."].
- Deviations of the text bar that hold now (status of 27 Nov 2026 in `docs/material-deviations.md`): the bar is at the top of the text, not at the bottom of the window (EB3), and one docked bar holds the text tools, the active block's tools and the main tools (EB2; owner, 13 Nov 2026: "No, we shouldn't keep two rows"). It has no divider, and Undo, Redo and Insert block, then the `⋮`, stand at the right end in every place (TB2; owner, 14 Nov 2026). It fills its width with as many tools as fit, in order, and the rest go in the `⋮` (TB3; owner, 14 Nov 2026).
- A theme sets the `--mo-comp-toolbar-*` tokens on `.mo-toolbar`, unlayered. It does not write the colour of a toggle's states itself.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/toolbars/overview, /specs, /guidelines, /accessibility · MWG: none read · Every site: gets the same docked and floating toolbars; a theme changes them by setting its toolbar tokens on `.mo-toolbar`, and an app gets `Toolbar` from the theme.
