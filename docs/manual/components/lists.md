# Lists

A list is a continuous, vertical index of text and images, each row an item a person can read, pick or act on. The CMS's part is `List` with `ListItem`, drawn as Material 3 Expressive prints it (standard and segmented styles). The List block and the Expand block are built on it: [../blocks/list.md](../blocks/list.md), [../blocks/expand.md](../blocks/expand.md).

## Overview

- Use a list to help people find one item and act on it. Order items in a logical way (alphabetical, numerical), keep them short and easy to scan, and show icons, text and actions in one format [M3: lists/overview].
- Two variants: Expressive (recommended for new designs: segmented style, highlighted selection, slots) and baseline (still available, square corners, standard colours) [M3: lists/specs, Variants]. The CMS draws the Expressive list [CLAUDE.md, *The order of priority*: Expressive first until the base theme].
- Two styles, a visual choice that never changes behaviour: standard (items on the surface they stand on) and segmented (each item on its own surface, a small gap between) [M3: lists/specs, Styles].
- A list has one selection mode at a time: single-action (the whole item does one thing, such as opening a page), multi-action (a primary action and one to three secondary actions in the trailing slot), single-select (radio buttons), multi-select (checkboxes or switches), or non-interactive (nothing to press) [M3: lists/specs, List selection; lists/guidelines, Behavior]. Only one selection control sits in an item [M3: lists/specs, Selection lists].
- A list item expands and collapses, folder-like, to show items inside it. M3 also prints swipe to reveal, available on Android Views only; the CMS draws no swipe [M3: lists/specs, List interactions].
- On compact windows a list runs edge to edge and an item opens a page of details; from medium windows a list and its details sit side by side, or the list becomes cards or a carousel [M3: lists/guidelines, Adaptive design]: [cards.md](cards.md), [carousel.md](carousel.md).
- Keep line length near 40 to 60 characters; adjust margins or columns when the list widens [M3: lists/guidelines, Line length].

## Specs

| Part | Value |
| :--- | :--- |
| Item height | 56dp (one line), 72dp (two lines), 88dp (three lines); the tallest element sets it |
| Space | 16dp leading and trailing, 10dp above and below, 12dp between elements |
| Segmented gap | 2dp between items |
| Corners | list container large (16dp); item at rest extra small (4dp); pointed at medium (12dp); pressed, focused, dragged and selected large (16dp) |
| Leading avatar | 40dp, full corner, label in title medium |
| Leading icon, trailing icon | 24dp baseline, 20dp Expressive |
| Leading image | 56 by 56dp; Expressive corner small |
| Leading video | 100 by 56dp (small), 114 by 64dp (large); corner small |
| Text | label body large; supporting body medium; overline and trailing text label small |
| Alignment | middle-aligned; top-aligned at 88dp or more, or at three lines or more; leading icon 8dp from the top (12dp at 88dp or more) |
| Target | 48dp |

[M3: lists/specs, Measurements, List (baseline) and Layout; tokens `md.comp.list.*` in `docs/m3-tokens/md.comp.list.json`. M3 prints the Expressive measurement diagram as an image only; the values above are the tokens'.]

| Role | Colour |
| :--- | :--- |
| Container | surface |
| Label text | on surface |
| Supporting text, overline, trailing text, icons | on surface variant |
| Leading avatar, its label | primary container, on primary container |
| Selected container, its text and icons | secondary container, on secondary container |
| Divider | outline |
| Focus indicator | secondary |

States: enabled, disabled (text and icons at 38%, state layer 10%), hovered, focused, pressed, dragged (elevation level 4) [M3: lists/specs, States; tokens `md.comp.list.list-item.*`]. A selected item changes its corners to large all around [M3: lists/specs, Shape morphing].

- Anatomy: container and label text are required; overline, supporting text, trailing text, trailing icon, leading avatar, leading icon and leading media (image or video), a trailing or leading selection control, and a divider are optional [M3: lists/specs, Anatomy].
- Class names: `mo-list` with `mo-list__segmented`, `mo-list__expand`, `mo-list__dividers-inset`, `-middle-inset`, `-none` (none for a standard list's full-width line), and `mo-is-not-prose`; items `mo-list__item-container` with `mo-list__item-two-line`, `-three-line`, `-selected`, `-disabled`, `-dragged`; `mo-list__item-multi-action`; slots `mo-list__item-leading`, `-leading-icon`, `-leading-avatar`, `-trailing`, `-trailing-supporting`, `-select-box`; `mo-list__item-expand` (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-list-list-item-container-height`, `--mo-comp-list-list-item-selected-container-color`, `--mo-comp-list-segmented-gap`, declared in `theme/styles/tokens/material/comp/list.css` and `theme/styles/tokens/ui/comp/list.css`. The row's height is the token height plus the density step, never below `--mo-sys-target-size` [M3: lists/specs "Targets 48dp"; foundations/layout/grids-spacing/density].
- Props of `List` (`theme/ui/List.tsx`): `kind` (`standard` default, `segmented`), `dividers` (`full-width` default for a standard list, `inset`, `middle-inset`, `none`; a segmented list has none), `expand`. A list is never in the text's prose style. `listClasses(kind, dividers, expand)` gives the classes to Astro markup.
- Props of `ListItem`: `headline`; `subhead` (the overline); `supporting`; `lines` (1, 2 or 3); `leadingIcon`, `leadingAvatar` (a letter or an image), `leadingImage`, `leadingVideo`, `leading` (anything); `trailingSupporting`, `trailingIcon`, `trailing`; `control` (`checkbox`, `radio-button` or `switch`, `at` leading or trailing); `selected`, `disabled`; `href` (a link), `onClick` (a button), else a `<div>`; `actions` (secondary actions, making it a multi-action item); `truncate`; `selectable`, `selecting`, `onSelectedChange`; `expand` with `expandName`, `expandOpen`, `expandProps`, `expandToggle`; `children` (what folds out, or a sheet it opens). Other attributes go on the item. The slots are also parts: `ListItemLeading`, `ListItemLeadingIcon`, `ListItemTrailingSupporting`, `ListItemTrailingIcon`, `ListItemSelectBox`.
- The editor's rows: `ListItem`, `PickListItem` (a name and what is chosen, opens a sheet) and `ChoiceListItem` in `src/ui.tsx` wrap `SiteListItem`, with `icon`, `count`, `arrow` [`src/ui.tsx`, `src/themeUi.ts`].

## Guidelines

- Use `List` and `ListItem` from `@theme/ui/List` on the site, `SiteList` and `SiteListItem` from `src/themeUi.ts` and `ListItem` from `src/ui.tsx` in the editor. Never write a row's markup or CSS yourself [skill `developer`, *The hard rule*].
- Place supporting visuals and the primary text in the same position in every item, at the leading edge; never in the middle of a row. Keep label text brief and supporting text to one to three lines [M3: lists/guidelines, Usage, Leading media, Label & supporting text].
- A leading icon relates to the label. A trailing icon shows status (locked, pinned) and is not interactive; a trailing action is an icon button, and a choice is a selection control [M3: lists/guidelines, Icons]: [icon-buttons.md](icon-buttons.md), [checkbox.md](checkbox.md). Trailing text holds a price, count or date [M3: lists/guidelines, Trailing text].
- An avatar is round and stands for a person or a thing; use square or rectangular images for products and videos [M3: lists/guidelines, Avatars]. `Avatar` (`theme/ui/Avatar.tsx`) is the part; M3 prints no page of its own for it.
- Checkboxes select several items, switches turn settings on and off, radio buttons pick one. A single-select item has no secondary actions and no checkbox; a multi-select item has no secondary actions and no radio button; a single-action item has no secondary actions and no persistent selected state [M3: lists/guidelines, Behavior].
- A selected item shows more than colour: a checkbox, a leading or trailing icon, or a second cue [M3: lists/accessibility, Indicate selection with more than color].
- A selectable item draws M3's selection checkbox: trailing when something leads the item, leading in a text-only item; with a mouse it shows on the item pointed at or focused, and on every item once one is selected; a touch never shows it before that. A long press selects (`selectable`) [M3: lists/specs, Configurations "With leading icon and trailing checkbox"; code: `theme/ui/List.tsx`].
- Use gaps (the segmented style) for contained lists; limit dividers to uncontained or complex lists that need stronger separation [M3: lists/guidelines, Gaps & dividers]. The default line of a standard list and the inset lines are the divider's [divider.md](divider.md).
- The markup is native: `<ul>` and `<li>`, `<a>` for `href`, `<button>` for `onClick`, `<details>` and `<summary>` for `expand` so the item is a button for the keyboard and screen readers with no script [MWG: accordion]. Do not put headings inside a `summary` [MWG: accordion].
- A list in a card sits inside the card's 16dp padding; the card's title takes the row's 16dp so both line up [`docs/material-deviations.md`, *A list inside a card*; M3: cards/specs, lists/specs].
- A theme sets the list's M3 tokens on `:root` and a block's own tokens on its root element; it never styles a row by another selector. An app draws rows with `@theme/ui/List` only [token pattern rule 8; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/lists/overview, /specs, /guidelines, /accessibility · MWG: accordion · Every site: gets the same heights, corners and states from the same tokens; a theme changes a list by setting its M3 tokens on `:root`, and an app asks for a `kind`, `dividers` and the slots of `ListItem` only.
