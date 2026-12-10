# Scroll fields

A scroll field lets a person pick a number or a short text from a list that scrolls past a fixed centre. The CMS's part is `ScrollField` (the theme's, `theme/ui/ScrollField.tsx`); the scroll time picker draws its hours and minutes with it.

## Overview

- Use a scroll field to choose from a list of options, best numbers: a measurement, a distance, a weight, a temperature or a time [M3: scroll-fields/guidelines, Usage].
- To choose a time use the time picker, not loose scroll fields [M3: scroll-fields/guidelines, Usage].
- Place several fields side by side when the values belong together, and give each field that tracks a different value its own label [M3: scroll-fields/guidelines, Usage].
- Every scroll field has a way to type the value with the keyboard: a toggle button next to the field, or a separate text field. The time picker has the toggle built in [M3: scroll-fields/guidelines, Support keyboard input; accessibility, Include both swipe & text input options].
- Place a scroll field inline with the content where it can be. If it cannot, use a non-modal dialog; a modal dialog rarely, when the UI is too cluttered for a non-modal one [M3: scroll-fields/guidelines, Placement].
- Keep lists short enough to scroll to a value quickly. Avoid consecutive numbers of five or more digits; add intervals between values, or use a text field for precise entry [M3: scroll-fields/guidelines, Sizing].
- The scroll field is part of M3 Expressive and has no baseline variant [M3: scroll-fields/overview, M3 Expressive update]. M3 lists the web implementation (Wiz) as unavailable, so the CMS builds it from the tokens `md.comp.scroll-field.*` (`docs/m3-tokens/md.comp.scroll-field.json`) [owner, 15 Nov 2026: "Priority: 1 Modern web, 2 MD3 Expressive, 3 MD3 …"].

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Container | 200dp high, 120dp at least; shape `md.sys.shape.corner.large`; colour `surface-container-lowest`; hugs its contents down to a minimum width per size | M3: scroll-fields/specs; tokens `md.comp.scroll-field.container.*` |
| Width, small (1-2 digits) | 100dp at least | M3: scroll-fields/guidelines, Sizing |
| Width, large (4 digits) | 186dp at least | M3: scroll-fields/guidelines, Sizing |
| Width, medium (3 digits) | at least `--mo-comp-scroll-field-container-3-digits-min-width` | M3: scroll-fields/specs (see the report) |
| Items | gap `md.sys.measurement.space200` (16dp); inactive number `outline`, `display-medium`; selected number `on-surface`, emphasized `display-large` | M3: scroll-fields/specs; tokens `md.comp.scroll-field.item.*` |
| Selection | the item in the middle snaps into place; transition `md.sys.motion.spring.fast.spatial` | M3: scroll-fields/guidelines, Motion; tokens |
| Active field (focused) | outline 2dp `primary`, selected number `primary`, caret `primary` | M3: scroll-fields/specs; tokens `md.comp.scroll-field.active.*` |
| Hover, focus | state layer `on-surface` at `md.sys.state.hover.state-layer-opacity` and `focus.state-layer-opacity` | M3: scroll-fields/specs; tokens |
| Focus indicator | `secondary`, thickness and outer offset from `md.sys.state.focus-indicator.*` | M3: scroll-fields/specs; tokens |
| Disabled | container and items at `md.sys.state.disabled.state-layer-opacity`; active outline and selected number `on-surface` | M3: scroll-fields/specs; tokens |
| Targets | an inactive value is 48dp high at least, outside the container by default | M3: scroll-fields/accessibility, Targets |

- Corner radius is never less than 16dp. Inactive values are cropped by the container, which shows that more values can be scrolled to [M3: scroll-fields/guidelines, Customizations].
- Larger windows get a taller and wider field, or one that fills its container, or one of a fixed size [M3: scroll-fields/guidelines, Adaptive design; specs, Measurements].
- Class names: `mo-scroll-field` with `mo-is-small`, `mo-is-medium`, `mo-is-large`, `mo-is-input`, `mo-is-disabled`; parts `mo-scroll-field__list` (the scrolling list, `role="spinbutton"`), `mo-scroll-field__item` (`data-selected` on the one in the middle), `mo-scroll-field__text-field` (the input mode), `mo-scroll-field__error` (`docs/class-names.md`).
- Tokens: M3's names with the prefix, `--mo-comp-scroll-field-container-height`, `-container-min-height`, `-container-2-digits-min-width`, `-container-4-digits-min-width`, `-items-gap`, `-container-shape`, `-container-color`, `-item-unselected-color`, `-item-selected-color`, `-active-container-outline-color`, `-active-container-outline-width`, `-active-item-selected-color`, `-state-layer-color`, `-hovered-state-layer-opacity`, `-focused-state-layer-opacity`, `-focused-indicator-*`, `-container-disabled-opacity`, `-item-disabled-opacity`. They are declared on `:where(.mo-scroll-field)` in `@layer components` in `theme/styles/tokens/ui/comp/scroll-field.css`; Material's values are in `theme/styles/tokens/material/comp/scroll-field.css`. A state switches the current-value tokens and one rule in `theme/styles/ui/scroll-field.css` paints. A token M3 does not print (`--mo-comp-scroll-field-item-selected-label-text-weight`, 500, M3's "emphasized") is listed in `scripts/m3-tokens.ours.mjs` [owner, 4 Dec 2026: "Everything must come from a token. If there is a calculation the calculation must be in a token."; token pattern rules 3 to 5 and 7].
- A theme sets the field's tokens on `.mo-scroll-field`, unlayered, never the current-value tokens [token pattern rule 8].

## Guidelines

Which export to use:

| Where | Use |
| :--- | :--- |
| The editor and the site's own parts | `SiteScrollField` (state, form value, input mode) and `SiteScrollFieldContainer` (only the drawing) from `src/themeUi.ts`; `src/ui.tsx` has no wrapper |
| A theme | `@theme/ui/ScrollField`, `@theme/ui/ScrollFieldContainer` |
| The site's page | `theme/ui/scrollField.script.ts` runs on every page with a field; it makes the swipe, tap and keys work and writes the value into the hidden input |

Never write a list of your own that scrolls and snaps [developer skill, hard rule: no own components].

Props of `ScrollField`:

| Prop | What it does |
| :--- | :--- |
| `items` | Numbers or texts, or both as `{ value, label }` |
| `value` | The selected item's value; a value from outside moves the field |
| `label` | The field's name, read by a screen reader and shown in the input mode's text field. Label every field of a row that tracks a different value |
| `size` | `small`, `medium` or `large`: the minimum width. Without it the longest label decides (1-2, 3, 4 characters) |
| `looping` | An endless list (drawn three times, the middle copy at rest) instead of one with ends |
| `mode` | `scroll` (the default) or `input`: the field swapped for the theme's `TextField` to type the value |
| `invalidText` | What to say under the input mode's text field when what is typed is none of the items |
| `name` | A hidden input a form sends the value in |
| `onChange` | Called with the item's value once the scroll has come to rest |
| `disabled`, `valueText`, `className` | Disabled; a screen reader's text for the value when the label is not enough (the time picker's `2 PM`); a class on the field |

Rules:

- A person scrolls by swiping or dragging, with the wheel, or by tapping the inactive value above or below. Items snap to the middle; the selected one is darker and larger [M3: scroll-fields/guidelines, Behavior].
- In the input mode the numeric or standard keyboard picks the value; for strings the selection auto-completes from the first character entered. Errors show below the field and mark the wrong value. `ScrollField` sets `inputMode` by the items and shows `invalidText` in `mo-scroll-field__error` [M3: scroll-fields/guidelines, Input behavior].
- Keys: Tab focuses the field; Up and Down select the item above and below; Enter activates (`onEnter` in `scrollFieldControl.ts`, not while an input method composes a character). Page Up, Page Down, Home and End are added, as in any list [M3: scroll-fields/accessibility, Keyboard navigation; MWG: ime-safe-enter-submit].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/scroll-fields/overview, /specs, /guidelines, /accessibility · MWG: forms, ime-safe-enter-submit · Every site: gets the same field and tokens; a theme changes it by setting its M3 tokens on `.mo-scroll-field`.
