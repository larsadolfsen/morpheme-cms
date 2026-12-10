# Buttons

A button runs one action. The CMS's part is `Button`, drawn as Material 3 Expressive prints it (default and toggle buttons, five sizes, two shapes). It also holds M3's *All buttons* guide: pick the button by the emphasis the action needs.

## Overview

- Buttons prompt most actions; use them for discrete actions, not for every action. Too many buttons break the visual hierarchy: put low-priority actions in an overflow menu or in icon buttons [M3: buttons/guidelines, Usage].
- Choose the kind by emphasis, highest first: filled (the important, final action that completes a flow, ideally one per page), tonal (lower priority that needs more than an outline), outlined (medium emphasis, pairs with filled for a secondary action), text (lowest priority) [M3: all-buttons/overview "consider the level of emphasis each button type provides"; buttons/guidelines, Color styles].
- Two variants: default, and toggle for a binary choice such as Save or Favorite. A toggle never uses the text kind [M3: buttons/overview; buttons/specs, Color].
- Elevated is M3's fifth kind, "only when absolutely necessary" [M3: buttons/guidelines]. The blocks a writer sets up offer four kinds and no Elevated [owner, 16 Nov 2026: Material's five common buttons "without Elevated, which looks flat on the site's surface"].
- A button group holds buttons that relate to each other: [button-groups.md](button-groups.md). A button that is only an icon: [icon-buttons.md](icon-buttons.md).

## Specs

| Size | Height | Icon | Space at the ends | Icon to label | Square corner | Pressed corner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Extra small | 32dp | 20dp | 12dp | 4dp | 12dp | 8dp |
| Small (default) | 40dp | 20dp | 16dp | 8dp | 12dp | 8dp |
| Medium | 56dp | 24dp | 24dp | 8dp | 16dp | 12dp |
| Large | 96dp | 32dp | 48dp | 12dp | 28dp | 16dp |
| Extra large | 136dp | 40dp | 64dp | 16dp | 28dp | 16dp |

The round shape has fully rounded corners at every size [M3: buttons/specs, Measurements and Corner sizes; tokens `md.comp.button.<size>.*` in `docs/m3-tokens/`]. M3 recommends 16dp padding for a small button and no longer 24dp [M3: buttons/overview, M3 Expressive update]. Labels: label large (extra small, small), title medium (medium), headline small (large), headline large (extra large) [`md.comp.button.<size>.label-text`].

| Kind | Default (container, icon and label) | Toggle off | Toggle on |
| :--- | :--- | :--- | :--- |
| Elevated | surface container low, primary | surface container low, primary | primary, on primary |
| Filled | primary, on primary | surface container, on surface variant | primary, on primary |
| Tonal | secondary container, on secondary container | same | secondary, on secondary |
| Outlined | no fill; outline variant edge; on surface variant | same | inverse surface, inverse on surface |
| Text | no container; primary | none: no toggle | none |

[M3: buttons/specs, Color. Other roles are allowed when container and label keep 3:1 contrast, for example tertiary.]

- States: enabled, disabled, hovered, focused, pressed [M3: buttons/specs, States]. Elevated sits at elevation 1 and at 0 disabled. Outlined and text buttons keep no fill at rest; their state layers and disabled opacity are the other kinds' [M3: buttons/specs].
- Shape morph: a pressed button takes the pressed corner; a toggle that is on changes from round to square, and from square to round if it rests square [M3: buttons/specs, Shape morph].
- Target: extra small and small buttons keep a 48x48dp target [M3: buttons/specs, Target areas]. The CMS paints it as an invisible area, 48dp on touch and 44dp for a mouse (`--mo-sys-target-size`), that never crosses a neighbour in a group (`theme/styles/ui/target-size.css`) [M3: foundations/layout/grids-spacing/density "Accessible targets should retain a minimum of 48x48dp"].
- Class names: `mo-button` with `mo-is-filled`, `-tonal`, `-elevated`, `-outlined`, `-text`; `mo-is-xsmall`, `-medium`, `-large`, `-xlarge` (none for small); `mo-is-square` (none for round); `mo-is-error`; `mo-button__trailing-icon`, `mo-button__busy`, `mo-button__selected-icon` and `-unselected-icon` (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-button-filled-container-color`, `--mo-comp-button-small-container-height`, `--mo-comp-button-medium-pressed-container-shape`, declared on `:where(.mo-button)` in `@layer components`. A kind, size or state only switches the current-value tokens (`--mo-comp-button-box`, `-inline`, `-glyph`, `-corners`, `-gap`, `-pressed`); one rule paints. No `var()` fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7].
- Props (`theme/ui/Button.tsx`): `kind` (`filled` default, `tonal`, `elevated`, `outlined`, `text`), `size`, `shape`, `tone="error"`, `selected` (a boolean makes it a toggle, `aria-pressed`; never with `href` or the text kind), `busy`, `icon`, `trailingIcon`, `href` (a link), `type`; other attributes go on the element. `buttonClass()` gives the classes to Astro markup.

## Guidelines

- Use `Button` from `@theme/ui/Button` on the site; in the editor use `Button` or `LinkButton` from `src/ui.tsx`, and `SiteButton` from `src/themeUi.ts`. Never write a button's markup or CSS yourself [skill `developer`, *The hard rule*].
- Label text is one to three words, sentence case, on one line, never truncated or wrapped. The icon goes before the label; use one icon at most. The width fits the label and is never narrower than it; constrain a button that would grow long and flat on a large window [M3: buttons/guidelines, Anatomy and Adaptive design]. Action labels are active verbs: `Add tag`, `Edit page`, `Save` [CLAUDE.md, *Word choice*].
- A toggle uses the outlined icon off and the filled icon on; `Button` draws the filled one where the icon has one. Keep both labels about the same length [M3: buttons/guidelines, Toggle buttons].
- A dialog's actions, a snackbar's action and a tooltip's action are text buttons, the confirming one at the trailing edge [M3: buttons/guidelines "Dialogs use text buttons"; owner, 27 Nov 2026: "buttons follow Material 3"].
- A small inline add action in the editor (`Add list row`, `Add button`, `Add card`) is a text button at low priority and an outlined button at medium [owner, 27 Nov 2026: "agree"].
- A danger button is outlined or filled in the error role through `tone="error"`: Delete page and Delete post filled, Discard outlined. It is the theme's one rule, so the editor and the site match [owner, 26 Nov 2026: "Danger buttons are text buttons. Change to outlined." and "Delete page, change it to filled. Both in red."; `docs/material-deviations.md` TB6; M3 prints no error button].
- Do not put an outlined or text button on an image or video; use filled, or give the button a contrasting container. The outlined style looks like a chip: use filled or tonal beside chips [M3: buttons/guidelines, Color styles]. Do not underline a text button; use a link in the text instead [M3: buttons/guidelines].
- `busy` disables the button and sets `aria-busy`; for the first 200ms nothing changes, then the label and icons go and a loading indicator in the label's colour stands in a circle [code: `theme/ui/Button.tsx`; M3: loading-indicator].
- Keep items in the same order when a layout changes for a large window, and keep the icon and label grouped and centred [M3: buttons/guidelines, Adaptive design].
- A theme sets a button's M3 tokens on `.mo-button`, unlayered; it never sets a current-value token and may replace the part with its own `ui/Button.tsx` [token pattern rule 8; skill `theme`]. An app draws buttons with `@theme/ui/Button` only [`docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/buttons/overview, /specs, /guidelines, /accessibility; https://m3.material.io/components/all-buttons/overview · MWG: not retrieved (the command was refused) · Every site: gets the same sizes, shapes and kinds from the same tokens; a theme changes a button by setting its M3 tokens on `.mo-button`, and an app asks for a `kind`, `size` and `shape` only.
