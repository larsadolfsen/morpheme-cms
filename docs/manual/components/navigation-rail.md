# Navigation rail

A navigation rail puts the main destinations down the leading edge of a medium or larger screen, collapsed (icon over label) or expanded (icon beside label). The CMS's part is `NavigationRail` with `NavigationRailItem` and `NavigationRailSection` (the theme's, `@theme/ui/NavigationRail`), used in the editor through `MainDrawer` with `MainRailItem` and `MainRailSectionItem` in `src/ui.tsx`.

## Overview

- Use a rail for three to seven top-level destinations on medium and larger windows. Do not hide the collapsed rail; on a compact window use a navigation bar ([navigation-bar.md](navigation-bar.md)); never show a rail and a bar at once [M3: navigation-rail/guidelines].
- M3 Expressive's collapsed rail replaces the baseline rail, and the expanded rail replaces the navigation drawer. The expanded rail is standard (beside the content) or modal (over it, behind a scrim), and it may hide when collapsed [M3: navigation-rail/overview]. The CMS draws the Expressive rail (priority 1) [CLAUDE.md, *The order of priority*]. The baseline rail is not drawn.
- The expanded rail's site and editor form is the drawer part ([navigation-drawer.md](navigation-drawer.md)). In the editor the rail is only ever collapsed; its menu button opens the drawer.

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Collapsed container | width 96dp (narrow 80dp), shape none, top space 44dp, 4dp between items | `docs/m3-tokens/md.comp.nav-rail.collapsed.json` |
| Expanded container | width 220dp minimum, 360dp maximum, top space 44dp, modal shape 16dp | M3: navigation-rail/specs; `docs/m3-tokens/md.comp.nav-rail.expanded.json` |
| Item | icon 24dp; height 64dp (56dp short); 16dp leading and trailing space; 6dp vertical space | `docs/m3-tokens/md.comp.nav-rail.item.json` |
| Vertical item | indicator 56dp by 32dp; icon and label 4dp apart | `docs/m3-tokens/md.comp.nav-rail.item.vertical.json` |
| Horizontal item | indicator 56dp high; icon and label 8dp apart; it may fill the width | `docs/m3-tokens/md.comp.nav-rail.item.horizontal.json` |
| Colour roles | container `surface-container` (optional); icon active `on-secondary-container`; indicator `secondary-container`; label active `secondary` (vertical) or `on-secondary-container` (horizontal); inactive `on-surface-variant`; badge `error` and `on-error` | M3: navigation-rail/specs, Color |

- The target area always spans the full width of the rail [M3: navigation-rail/specs].
- Classes: `mo-nav-rail` (a `<nav>`; `mo-nav-rail__modal`, `mo-nav-rail__hide`), `mo-nav-rail__header`, `mo-nav-rail__menu`, `mo-nav-rail__header-content`, `mo-nav-rail__items`, `mo-nav-rail__section`, `mo-nav-rail__section-label`, `mo-nav-rail__item` (open one `aria-current`), `mo-nav-rail__indicator`, `mo-nav-rail__icon`, `mo-nav-rail__badge`, `mo-nav-rail__label`, `mo-nav-rail__trailing-supporting`, `mo-nav-rail__scrim` (`docs/class-names.md`).
- Tokens: M3's names with the prefix (`--mo-comp-nav-rail-collapsed-container-width`, `-expanded-width`, `--mo-comp-navigation-rail-active-indicator-color`, `-active-indicator-shape`, `-inactive-label-text-color`, `-active-label-text-color`, `-modal-surface`, `-scrim`), declared in `theme/styles/tokens/ui/comp/navigation.css` and Material's values in `theme/styles/tokens/material/comp/navigation.css`. Where M3's token table prints `surface` for the rail container and its Specs page prints `surface container`, the part reads the page: `--mo-comp-navigation-rail-surface` is `surface-container`, listed in `scripts/m3-tokens.ours.mjs` with that reason [M3: navigation-rail/specs, Color; owner, 4 Dec 2026: "Everything must come from a token"].
- Props (`theme/ui/NavigationRail.tsx`): `NavigationRail` takes `label` and `menuLabel` (required), `menuIcon`, `expanded`, `modality` (`standard` or `modal`), `expandedBehavior` (`collapse` or `hide`), `fab` (an extended FAB that shows only its icon while collapsed), `header` (shown under the menu button while expanded), `scrim` (a modal rail's, on by default) and `onExpandedChange` (the caller expands and collapses it; without it `navigationRail.script.ts` does). `NavigationRailItem` takes `href` (without it a button), `icon`, `label`, `selected`, `badge` and `trailingSupporting` (shown while expanded). `NavigationRailSection` takes `label` (shown while expanded; a line while collapsed). `navigationRailClasses(modality, expandedBehavior)` gives the classes to Astro markup.
- Another button may open a hidden rail: give it `data-navigation-rail-menu` and `aria-controls` with the rail's id. A modal rail closes on its scrim, on Escape and on following one of its links; when it hides with focus inside, focus returns to the button that opened it (`theme/ui/navigationRail.script.ts`).
- M3's text omits the state-layer opacities and the focus indicator; they are M3's token values as declared in `docs/m3-tokens/md.comp.nav-rail*.json`.

## Guidelines

- Give the rail destinations a symbolic icon and a one-word label that never truncates or shrinks; a label may break over two lines [M3: navigation-rail/guidelines]. Draw the open destination's icon filled.
- Keep destinations fixed while the page scrolls. Put badges on the icon (small or large; beside the label while expanded) [M3: navigation-rail/guidelines].
- Put a FAB at the top of the rail at elevation level 0. Do not put a logo there that could be mistaken for a button [M3: navigation-rail/guidelines].
- Use a modal expanded rail for dense layouts or many items. It reveals secondary destinations from the menu icon, which changes when the rail is expanded; the indicator hugs the label while expanded and may fill the width [M3: navigation-rail/guidelines].
- When content scrolls horizontally beneath the rail, give the rail elevation level 1 or a divider [M3: navigation-rail/guidelines].
- In the editor use `MainDrawer` with `rail` (its destinations as `MainRailItem` and `MainRailSectionItem`, `railFooter` pinned at the bottom): from the medium window up the collapsed rail stands in the drawer's place while the drawer is closed; its menu button or a section opens the drawer, which is modal at medium and standard from expanded [M3: navigation-rail/guidelines; `lib/menu-layout.mjs`]. The rail's items are filled while open. Below medium there is no rail: the menu button sits in the top app bar and opens the modal drawer.
- On the site use `NavigationRail` from `@theme/ui/NavigationRail`. Never write a rail's markup or CSS yourself [skill `developer`, *The hard rule*]. A theme sets the M3 tokens on `.mo-nav-rail` and may replace the part with its own `ui/NavigationRail.tsx`; it never sets a current-value token [token pattern rules 6 and 8; skill `theme`].
- Keyboard: Tab and arrows move between the interactive parts; Space or Enter selects; focus starts on the first interactive part (menu button, FAB or item). Only a modal expanded rail has a predictive back gesture [M3: navigation-rail/accessibility; navigation-rail/guidelines].
- The editor's rail and drawer lists scroll with no scrollbar drawn (owner, 26 Nov 2026, kept in `src/editor-ui.css`).

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/navigation-rail/overview, /specs, /guidelines, /accessibility · MWG: none read · Every site: gets the same rail and tokens; a theme changes it by setting its M3 tokens on `.mo-nav-rail`, and an app draws it with `@theme/ui/NavigationRail`.
