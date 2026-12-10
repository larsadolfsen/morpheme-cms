# Navigation drawer

A navigation drawer shows the main destinations in a panel at the start edge, beside the content (standard) or over it behind a scrim (modal). The CMS's part is `NavigationDrawer` with its items (the theme's, `@theme/ui/NavigationDrawer`), used by the site's menu (`theme/components/MobileMenu.tsx`) and, in the editor, through `MainDrawer` with `MainDrawerSection`, `MainDrawerItem`, `MainDrawerSectionItem` and `MainDrawerBack` in `src/ui.tsx`.

## Overview

- M3 no longer recommends the navigation drawer in Expressive: it names the expanded navigation rail in its place [M3: navigation-drawer/overview; navigation-rail/overview]. The owner decided that the site's menu is M3's navigation drawer, built on the rail's code with the rail off, and that the editor keeps the rail beside it [owner, 21 Nov 2026, status of N3; `docs/material-deviations.md`, *The site's menu is the modal expanded navigation rail*]. The drawer's widths and item shapes are the expanded rail's ([navigation-rail.md](navigation-rail.md)).
- A standard drawer suits expanded, large and extra large windows and may be permanent or dismissible. A modal drawer suits any window, mostly compact and medium; it dismisses on selecting an item, on the scrim and on a swipe toward its edge [M3: navigation-drawer/guidelines].
- On a window narrower than 320 CSS px swap the drawer for a navigation bar ([navigation-bar.md](navigation-bar.md)). Never show two navigation components on one screen [M3: navigation-drawer/guidelines].
- The site header shows its menu inline while the links fit; the drawer opens from the header's menu button when they do not (a phone or a tablet). The button is at the start edge, or at the end edge when the site's `menuSide` is `end` (customization, not a deviation: owner, 21 Nov 2026).

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Container colour | `surface-container-low`; scrim from the `scrim` role | M3: navigation-drawer/specs, Color |
| Container (baseline) | height 100%, width 360dp, shape 0 16dp 16dp 0, modal the same without the shape | M3: navigation-drawer/specs |
| Item | icon 24dp, label start-aligned, active indicator `secondary-container`, active icon and label `on-secondary-container`, inactive `on-surface-variant` | M3: navigation-drawer/specs |
| Width in the CMS | hugs its content from 220dp to 360dp (320dp minimum on a compact window), at most the screen less 56dp | M3: navigation-rail/specs, Expanded; owner, 22 Nov 2026 |
| Scrim | `neutral-variant20` at opacity 0.4 | `docs/m3-tokens/md.comp.navigation-drawer.json`; owner, 21 Nov 2026 |

- Classes: `mo-navigation-drawer` (`mo-navigation-drawer__standard`, `__end`, `__bleed`, `__dialog`), `mo-navigation-drawer__scrim`, `__section`, `__section-label`, `__section-divider`, `__item` (open one `data-active`), `__icon`, `__selected-icon`, `__label`, `__badge`, `__trailing`, `__back`, `__row`, `__toggle`, `__subitem` (`docs/class-names.md`).
- Tokens (`--mo-comp-navigation-drawer-*`): `-surface`, `-shadow`, `-standard-shadow`, `-radius`, `-radius-rtl`, `-width` (set: that width), `-scrim-color`, `-scrim-opacity`, `-item-height`, `-item-padding`, `-item-radius`, `-item-active-surface`, `-item-active-text`, `-item-text`, `-section-gap`, `-section-label-text`, declared in `theme/styles/tokens/ui/comp/navigation.css` with Material's values in `theme/styles/tokens/material/comp/navigation.css`. The drawer reads `surface-container-low` because the Specs page prints it, where the token table prints `surface` (`scripts/m3-tokens.ours.mjs`) [M3: navigation-drawer/specs, Color; owner, 4 Dec 2026: "Everything must come from a token"].
- Props (`theme/ui/NavigationDrawer.tsx`): `NavigationDrawer` takes `variant` (`modal`, the default, or `standard`). `NavigationDrawerSection` takes `label` and draws a full-width `Divider` before it when it follows another section. `NavigationDrawerItem` takes `href` (without it a button), `active`, `icon` (outlined; filled while active), `badge` (text at its end) and `trailing` (an icon at the end, such as an arrow to a list). `NavigationDrawerRow` holds an item and its `NavigationDrawerToggle` (`label`, `expanded`), which unfolds `NavigationDrawerSubitem`s. `NavigationDrawerBack` (`label`) is the back row of a second level. `navigationDrawerClasses(variant)`, `navigationDrawerDialogClass`, `navigationDrawerEndClass`, `navigationDrawerBleedClass` and `navigationDrawerScrimClass` give the classes to a menu of its own.
- A modal drawer is a `<dialog>` opened with `showModal()`, so the page behind it is inert and its backdrop is the scrim. It enters and leaves in CSS with the site's motion springs and fades only under reduced motion; its `bleed` strip keeps a spring that overshoots from showing a gap at the edge. A swipe toward its edge closes it (`lib/drawer-swipe.mjs`).
- M3's text omits the state-layer opacities, the item height and the focus indicator; they are M3's token values as declared in `docs/m3-tokens/md.comp.nav-rail.item*.json` and `theme/styles/tokens/ui/comp/navigation.css`.

## Guidelines

- On the site build the menu with `NavigationDrawer` and its items; in the editor use `MainDrawer` (modal below the expanded window, standard from it, beside the collapsed rail) with `MainDrawerSection` and `MainDrawerItem`. Never write a drawer's markup, scrim or CSS yourself [skill `developer`, *The hard rule*]. A theme sets the M3 tokens on `.mo-navigation-drawer` and may replace the part with its own `ui/NavigationDrawer.tsx`; it never sets a current-value token [token pattern rules 6 and 8; skill `theme`].
- Put the drawer at the start edge, mirrored in right-to-left text. It scrolls on its own, and it appears with an enter and exit transition [M3: navigation-drawer/guidelines].
- Separate groups with a full-width divider, and only between groups. Give a section a label when the groups need names [M3: navigation-drawer/guidelines].
- Show an icon on every destination or on none. Do not wrap labels: truncate them [M3: navigation-drawer/guidelines].
- A destination that has sub-pages is one button with a trailing caret, `aria-expanded` and `aria-controls`; Enter and Space toggle it and focus stays on it [MWG: navbar "Use a `<button>` with `aria-expanded` and `aria-controls` as the trigger for nested site navigation"; `docs/material-deviations.md` K1, 21 Nov 2026].
- The modal drawer closes on a choice, on the scrim, on Escape and on a swipe toward its edge, and opens with focus on its first item [M3: navigation-drawer/accessibility; navigation-drawer/guidelines]. A two-level editor drawer answers Escape by going back a level first (`onEscape`).
- Keyboard: Space or Enter selects and moves focus to the new section; the arrow keys, Home and End move between items. The accessible name is the destination's name [M3: navigation-drawer/accessibility].
- The editor's header row holds the signed-in user at the start and the menu button at the end, above a divider; an optional `footer` item is pinned at the bottom after a divider.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/navigation-drawer/overview, /specs, /guidelines, /accessibility; https://m3.material.io/components/navigation-rail/specs · MWG: navbar · Every site: gets the same drawer and tokens; a theme changes it by setting its M3 tokens on `.mo-navigation-drawer`, and its menu is built with `@theme/ui/NavigationDrawer`.
