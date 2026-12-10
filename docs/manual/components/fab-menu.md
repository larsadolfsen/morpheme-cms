# FAB menu

A FAB menu opens from a FAB and shows two to six related actions above it. The CMS's part is `FabMenu` (`@theme/ui/FabMenu`; the editor uses it through `src/ui.tsx`). It replaces a speed dial and stacked small FABs.

## Overview

- Open a FAB menu only from a [FAB](floating-action-button.md), never from an [extended FAB](extended-fab.md) or any other component. Offer two to six related actions; never one. Do not show it with a floating toolbar or a navigation rail [M3: fab-menu/overview and /guidelines, Usage].
- One FAB menu size serves every FAB size. The FAB turns into a round close button while the menu is open, and the actions appear with the enter and exit transition, starting at the FAB's top-aligned trailing corner [M3: fab-menu/guidelines, Transitions].
- Every action has a label. Keep its icon unless it must go, because the icon tells actions apart. Actions hug their content: no fixed width, no truncation, every element rounded [M3: fab-menu/guidelines, Anatomy].
- Three colour sets: primary, secondary and tertiary. The primary set goes with a primary or primary container FAB; the secondary and tertiary sets go the same way [M3: fab-menu/specs, Color styles].
- Align the menu to the trailing edge of the screen; mirror it in right-to-left languages. The FAB margin is 16dp, and 24dp in large and extra large windows [M3: fab-menu/guidelines, Placement].
- When the window is short, the actions scroll behind the close button. Never cover an actionable element and its focus indicator completely [M3: fab-menu/guidelines, Placement and Accessibility].
- On the web a FAB menu is a FAB plus a menu. The FAB's accessible name describes the menu it opens [M3: fab-menu/guidelines, Web; fab-menu/accessibility, Web].

## Specs

Tokens `md.comp.fab-menu*` in `docs/m3-tokens/` [M3: fab-menu/specs, Tokens & specs]:

| Part | Value |
| :--- | :--- |
| Close button | 56 x 56dp, icon 20dp, elevation level3, shape full |
| Space between close button and first action | 8dp |
| Action | height 56dp, shape full, elevation level0 |
| Action label | title-medium (16/24, weight 500) |
| Action icon | 24dp |
| Action leading and trailing space | 24dp |
| Action icon-label space | 8dp |
| Space between actions | 4dp |

Each colour set has one token file for the actions and one for the close button [M3: fab-menu/specs, Color]:

| Set | Action container | Action icon and label | Close button container | Close button icon |
| :--- | :--- | :--- | :--- | :--- |
| Primary | primary container | on primary container | primary | on primary |
| Secondary | secondary container | on secondary container | secondary | on secondary |
| Tertiary | tertiary container | on tertiary container | tertiary | on tertiary |

States, for an action and for the close button: hover elevation level4 with an 8% state layer; focus and pressed elevation level3 with a 10% state layer; the state layer takes the icon's colour. The web menu inherits its states and specs from the baseline menu. M3 says the gap between FAB and menu can vary and recommends 4dp on the web, and its tokens give 8dp; the CMS uses the token's 8dp [M3: fab-menu/specs, Web].

Classes: `mo-fab-menu` with `mo-is-primary`, `mo-is-secondary` or `mo-is-tertiary` (`fabMenuClass()`); `mo-fab-menu__button` (the FAB, which is the close button while `aria-expanded="true"`); `mo-fab-menu__list` (the actions, `hidden` while closed); `mo-fab-menu__item` (one action, an extended FAB in the set's container colour). Names follow `docs/class-names.md`; tokens are declared in `theme/styles/tokens/material/comp/fab.css` (`docs/theme-token-files.md`).

Props of `FabMenu`: `icon`, `label` (the FAB's accessible name), `closeLabel` (the close button's), `items` (two to six, each `icon`, `label` and optionally `href`), `kind` (the colour set, default `primary`), `fabKind` (the FAB's colour, default the set's), `size` (any FAB size), `open`, `className`. The last action stands nearest the FAB.

## Guidelines

- **Use the part.** Use `FabMenu`; never write its markup or CSS, and never stack your own FABs [skill `developer`, *The hard rule: no own components*].
- **One FAB, one menu.** A screen has one FAB or one FAB menu. The FAB's colour and the set match (primary set with a primary or primary container FAB) [M3: fab-menu/specs, Color styles].
- **Two to six actions.** With one action draw the plain FAB. With none draw nothing. The editor's `FabMenu` in `src/ui.tsx` does this [M3: fab-menu/guidelines, Usage].
- **Placement.** Fixed at the trailing end of the screen, 16dp from the edges, 24dp in large windows, and clear of the safe area. The component does not place itself: the caller's `className` does (the editor's `mo-editor-fab`) [M3: fab-menu/guidelines, Placement].
- **Opening and closing.** The FAB's accessible name is `label` while closed and `closeLabel` while open (`aria-expanded`, `aria-controls`). Initial focus stays on the close button; focus then goes through the actions from the top one to the bottom one [M3: fab-menu/accessibility, Initial focus]. A choice, a tap outside, Escape or focus moving out closes the menu, and Escape returns focus to the FAB. `theme/ui/fabMenu.script.ts` does this: the theme's `Base.astro` runs it on a site, and `setUpFabMenu` runs it in the editor [code: `theme/ui/fabMenu.script.ts`].
- **Motion.** The actions enter and leave along the y axis towards the FAB and fade; with reduced motion only the fade stays. Springs: the fast spatial and fast effects springs, because the parts are small [M3: fab-menu/guidelines, Transitions; styles/motion/transitions/transition-patterns, Enter and exit; MWG `natural-interactions`].
- **A theme and an app.** A theme restyles the menu through M3 tokens (`--mo-comp-fab-menu-*`); an app uses `@theme/ui/FabMenu` only [skill `theme`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/fab-menu/overview, /specs, /guidelines, /accessibility · MWG: natural-interactions · Every site: gets the same sizes, colour sets, tokens and behaviour; a theme restyles it through M3 tokens and an app passes `icon`, `label`, `closeLabel` and `items` only.
