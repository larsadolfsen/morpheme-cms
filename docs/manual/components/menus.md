# Menus

A menu shows a list of choices or actions on a temporary surface, opened by a button, an icon button or a text field. The CMS's parts are `Menu`, `MenuGroup`, `MenuItem`, `MenuDivider`, `DropdownMenu` and `TextFieldMenu` (the theme's), used in the editor through `Menu`, `MenuItem`, `MenuDivider`, `Select` and `ChoiceMenu` in `src/ui.tsx`.

## Overview

- Use a menu for a short list of actions or choices that opens from a trigger and closes after one pick (multi-select stays open until dismissed) [M3: menus/guidelines, Behavior].
- A menu opened by a text field is a menu too: M3 calls the dropdown menu and the exposed dropdown menu both "menu", since they differ only in the element which opens the menu surface [M3: menus/overview]. The CMS's name for it is `TextFieldMenu`, and it belongs to this page. The editor's field with a menu is `Select` and `ChoiceMenu` (`src/ui.tsx`), not `TextFieldMenu`.
- M3 Expressive menus are the vertical menu with new shapes, standard and vibrant colour styles, selection states and submenu motion; the baseline menu stays available [M3: menus/overview]. The CMS draws the Expressive standard menu (priority 1), and the vibrant one with `color="vibrant"` [CLAUDE.md, *The order of priority*].
- A bar of navigation links is not a menu: use [navigation-bar.md](navigation-bar.md), [navigation-rail.md](navigation-rail.md) or [navigation-drawer.md](navigation-drawer.md). A set of views inside one screen is [tabs.md](tabs.md).

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Container | Expressive: shape large (16dp), elevation level 2, colour `surface-container-low` (standard) or `tertiary-container` (vibrant) | M3: menus/specs; `docs/m3-tokens/md.comp.menus*.json` |
| Item | height 44dp (baseline 48dp); 16dp leading and trailing space; 12dp between parts; icons 20dp (baseline 24dp); label in Label large, supporting text in Body small | `docs/m3-tokens/md.comp.menus.json` |
| Item shape | extra-small (4dp); first and last item medium (12dp) with extra-small inner corner; selected item medium (12dp) | `docs/m3-tokens/md.comp.menus.json` |
| Selected item | standard: `tertiary-container` with `on-tertiary-container`; vibrant: `tertiary` with `on-tertiary` | M3: menus/specs, Color |
| Text and state layer | `on-surface` (label, state layer), `on-surface-variant` (supporting text, icons) | M3: menus/specs, Color |
| Group | gap between groups 2dp, group padding 2dp, group shape small (8dp) | `docs/m3-tokens/md.comp.menus.json` |
| Focus indicator | 3dp, offset -3dp (inside the item), colour `secondary` | `docs/m3-tokens/md.comp.menus.json` |
| Baseline | width 112dp to 280dp, corner 4dp, item 48dp, 12dp left and right padding, 12dp between parts, divider 1dp with 8dp above and below, icon 24dp | M3: menus/specs, Baseline |

- Classes: `mo-menu` (`mo-is-vibrant`, `mo-menu__groups-divider`), `mo-menu__group`, `mo-menu__group-label`, `mo-menu__group-items`, `mo-menu__divider`, `mo-menu__item` with `mo-menu__item-leading`, `-icon`, `-check`, `-text`, `-label`, `-supporting`, `-trailing-supporting`, `-trailing-icon`, `-submenu-icon`, `mo-menu__item-submenu`, `mo-menu__submenu`; `mo-dropdown-menu`, `mo-dropdown-menu__menu`; `mo-select`, `mo-select__select`, `mo-select__option`, `mo-select__icon` (`docs/class-names.md`).
- Tokens: M3's names with the prefix (`--mo-comp-menus-container-shape`, `-standard-container-color`, `-menu-item-height`, `-menu-item-shape`, `-menu-item-first-child-shape`, `-menu-item-selected-shape`, `-menu-item-label-text-size`, `-standard-menu-item-selected-container-color`), declared on `:where(.mo-menu)` in `@layer components`; the vibrant colours on `.mo-menu.mo-is-vibrant` in `theme/styles/tokens/ui/comp/menu.css`; Material's values in `theme/styles/tokens/material/comp/menu.css` [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 1 to 5]. Tokens that are not M3's (`--mo-comp-menu-width`, `-min-width`, `-max-width`, `-max-height`, `-item-disabled-opacity`, `-group-gap`, `-divider-margin`, `-submenu-gap`, `--mo-comp-dropdown-menu-gap`, `--mo-comp-exposed-dropdown-menu-icon-*`) belong in `scripts/m3-tokens.ours.mjs` with their reason. A state only switches current-value tokens; the stylesheet `theme/styles/ui/menus.css` paints once.
- Props (`theme/ui/Menu.tsx`): `Menu` takes `color` (`standard` or `vibrant`) and `groups` (`gap` or `divider`); `MenuGroup` takes `label`; `MenuItem` takes `href` (a link; else a `<button>`), `selected`, `checked`, `disabled`, `icon`, `trailingIcon`, `supporting`, `trailingSupporting`, `submenu`, `open`; `DropdownMenu` takes the trigger as a `Button` (kind `outlined` by default) or, with `iconButton`, an `IconButton`. `menuClass`, `menuItemClass` and `menuClasses` give the classes to Astro markup. `TextFieldMenu` (`theme/ui/TextFieldMenu.tsx`) takes `label`, `options` (`value`, `label`, `disabled`), `value`, `supporting`, `error`, `kind` (`outlined` by default or `filled`), `id`, `className`; it is a theme text field around a native `<select>` drawn with `appearance: base-select`, and the arrow is `mo-select__icon`.
- A menu is a popover placed at its trigger with CSS anchor positioning and flips to the side with room; `theme/ui/dropdownMenu.script.ts` places it where anchor positioning is missing and handles the keyboard [M3: menus/guidelines; MWG: css-layout]. It fades in and out with the fast springs (`--mo-sys-motion-spring-*`); a submenu slides in from its parent and mirrors in right-to-left text. Reduced motion removes the movement [M3: menus/overview, submenu motion].
- M3's text omits the values of the state layers (hover, pressed) and the disabled opacity; they are M3's values as declared in `docs/m3-tokens/md.comp.menus.json` and `theme/styles/tokens/ui/comp/menu.css`.

## Guidelines

- On the site use `DropdownMenu` and `Menu` from `@theme/ui/Menu`, and `TextFieldMenu` from `@theme/ui/TextFieldMenu`. In the editor use `Menu`, `MenuItem` and `MenuDivider` from `src/ui.tsx` for a menu under a button, `Select` or `ChoiceMenu` for a field that picks one value, and `FabMenu` for a floating action menu. Never write a menu list, item or its popover yourself [skill `developer`, *The hard rule*]. A theme replaces the part with its own `ui/Menu.tsx` or `ui/TextFieldMenu.tsx`; the new name is the only name, with no alias [CLAUDE.md, *No backwards compatibility, no fallback*; owner, 3 Dec 2026: "no fall back in code eg aliases"].
- The editor's `Menu` opens as a popover from the `medium` width and as a bottom sheet titled with its `label` on a phone [M3: menus/guidelines "Consider adapting menus into bottom sheets on small screens"]. `Select` shows a menu on a computer from `medium` and a sheet on a phone, or when the list has search, groups or details; with `href` an option goes to a page.
- Keep items to short, active verbs or names. An item holds an icon, a label, supporting text and a trailing icon or text; never a button or a switch [M3: menus/guidelines, Slots].
- Separate groups with a divider (`groups="divider"`), and always in a scrollable menu or a text field with a menu. M3 notes that gaps between groups are not available on web and says to use a divider on web [M3: menus/guidelines, Gaps]. Never use more than two gaps, and none in a scrollable menu.
- Keep a disabled item in the list and show it disabled; do not remove it [M3: menus/guidelines].
- Mark the chosen item with `selected` (single choice) or `checked` (a check mark, several choices). A selected item shows its state with the tertiary colour and with a second cue, the check mark [M3: menus/accessibility, selected cue].
- Open a submenu beside its parent item; it opens on hover and on Right arrow, and closes on Left arrow and Escape [M3: menus/guidelines, Submenus; menus/accessibility].
- The trigger shows its pressed state while the menu is open [M3: menus/guidelines, Behavior].
- A menu never replaces the browser's context menu: a secondary click keeps the browser's menu (editor exception, `docs/material-deviations.md` P2) [owner, 13 Nov 2026: "So we keep the no right click menu"; owner, 21 Nov 2026, kept as it is].
- The site header's sub-menu is the theme's `Menu` (Expressive standard) and takes the keyboard of a menu: Enter, Space or Down arrow on its button opens it and focuses the first item; arrows move between items; Escape closes it and returns focus to the button; Tab out closes it [M3: menus/accessibility; owner, 2 Dec 2026: "We have md3 as priority 1 until we create the base theme"]. A group of links in the site's drawer is one button with a trailing caret, `aria-expanded` and `aria-controls` [MWG: navbar; `docs/material-deviations.md` K1] (see [navigation-drawer.md](navigation-drawer.md)).
- A theme sets the M3 menu tokens on `.mo-menu`, unlayered, and never sets a current-value token. An app draws menus with `@theme/ui/Menu` only [token pattern rules 6 and 8; skill `theme`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/menus/overview, /specs, /guidelines, /accessibility · MWG: css-layout, navbar · Every site: gets the same menu parts and tokens; a theme changes them by setting M3 tokens on `.mo-menu`, or replaces `ui/Menu.tsx` and `ui/TextFieldMenu.tsx`.
