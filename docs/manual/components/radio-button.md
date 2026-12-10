# Radio button

A radio button picks one option from a short list. The CMS's part is `RadioButton` with `RadioGroup`, drawn as Material 3 prints it (M3 prints no Expressive variant for it, so baseline M3).

## Overview

- Use radio buttons when one item can be chosen from a list, and checkboxes when several can; use switches only for a setting that is on or off [M3: radio-button/overview "Use radio buttons (not switches) when only one item can be selected from a list"; radio-button/guidelines].
- Use them for five options or fewer; for more, or when space is short, use a menu (`TextFieldMenu`) [M3: radio-button/guidelines "Use radio buttons when there are five or fewer options"].
- The CMS also draws a radio list inside two parts: `ChoiceGroup` (a connected button group that turns into a radio list when its labels do not fit) and `ChoiceCards` (outlined cards, each with a radio button). Both are in `src/ui.tsx`.

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Icon size | 20dp (`--mo-comp-radio-button-icon-size`) | M3: radio-button/specs |
| State layer size | 40dp, round (`--mo-comp-radio-button-state-layer-size`) | M3: radio-button/specs |
| Target size | 48dp (`--mo-comp-radio-button-target-size`) | M3: radio-button/specs |
| Colours | `primary` selected, `on-surface-variant` unselected; label `on-surface` in every state | M3: radio-button/specs, Color |
| States | enabled, hovered, focused, pressed, disabled; disabled is `on-surface` at 0.38 | M3: radio-button/specs; tokens `md.comp.radio-button.*` |

- Class names: `mo-radio-button` (a `<label>`), `mo-radio-button__box` (the state layer), `mo-radio-button__input` (the native `<input type="radio">`, drawn with `appearance: none` as M3's ring and dot), `mo-radio-button__text`, `mo-radio-button__label`, `mo-radio-button__supporting`; the group is `mo-radio-group` (a `<fieldset>`) with `mo-radio-group__label` (its `<legend>`) (`docs/class-names.md`).
- Tokens: M3's names with the prefix, `--mo-comp-radio-button-selected-icon-color`, `-unselected-icon-color`, `-selected-hover-state-layer-color` and `-opacity`, the focus, pressed and `-disabled-selected-icon-*` families (`docs/m3-tokens/md.comp.radio-button.json`), declared on `:where(.mo-radio-button)` in `theme/styles/tokens/ui/comp/radio.css`, in `@layer components`. A state only switches the current-value tokens `--mo-comp-radio-button-paint-icon` and `-state-layer`; one rule in `theme/styles/ui/radio-button.css` paints [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 5; no fallback, CLAUDE.md *No backwards compatibility, no fallback*].
- Tokens that are not M3's (the room before the name, the 48dp target, the ring width, the focus indicator, the label weight, the group's gap and label margin) are declared in the same file and listed in `scripts/m3-tokens.ours.mjs` [token pattern rule 3].
- A radio button in a list row (`.mo-list__item-control .mo-radio-button`) sets `--mo-comp-radio-button-gap: 0`: the row is the target [token pattern rule 6].
- Props (`theme/ui/RadioButton.tsx`): `label` (required), `supporting` (a line under the label), `checked` (chosen from the start), `className` (on the label); every other attribute (`name`, `value`, `disabled`, `onChange`, `data-…`) goes on the `<input>`. `RadioGroup` takes `label` (the legend) and `className`; other attributes go on the `<fieldset>`. `radioButtonClass()` and `radioGroupClass()` give the classes to Astro markup.
- M3's text omits the values of the state-layer opacities and the label type; they are M3's token values as declared in `docs/m3-tokens/md.comp.radio-button.json` and `theme/styles/tokens/ui/comp/radio.css`.

## Guidelines

- Use `RadioButton` and `RadioGroup` from `@theme/ui/RadioButton` on the site, and `SiteRadioButton` and `SiteRadioGroup` from `src/themeUi.ts` in the editor (`src/ui.tsx` has no wrapper of its own). Never write a radio `<input>` or its CSS yourself [skill `developer`, *The hard rule*]. For a choice of a few values in the editor, `ChoiceGroup` or `ChoiceCards` in `src/ui.tsx` come first.
- Pair every radio button with its own label; a click or tap on the icon or the label chooses it [M3: radio-button/guidelines "Always pair radio buttons with an adjacent label"; "A radio button is successfully selected when a person clicks or taps either the radio button icon or the label"].
- Stack the buttons vertically and start with one chosen; avoid a horizontal list. Do not nest radio buttons and do not use them for several choices [M3: radio-button/guidelines, Placement and Usage].
- Take effect at once, unless the radio buttons are in a dialog or a page that needs saving [M3: radio-button/guidelines, Behavior].
- Group the buttons of one choice with the same `name` on the `<input>` so the browser moves between them with the arrow keys, and give the group its name with `RadioGroup`'s `label` [M3: radio-button/accessibility "The accessibility label for a group of radio buttons is typically the same as its title. The role is Radio group"; MWG: forms].
- The group cannot be cleared once chosen; to let a person opt out, add a "None" or "Not applicable" option or a separate "Clear selection" [M3: radio-button/accessibility].
- Do not apply density to radio buttons: the target stays 48dp (`--mo-comp-radio-button-target-size`) [M3: radio-button/accessibility "Avoid applying density by default"].
- A radio button on a section on Primary, Secondary or Tertiary needs no extra rule: the tokens are declared on the component and read the section's roles (CLAUDE.md, *Colours in editor-drawn block parts*; token pattern rule 4).
- A theme sets the component's M3 tokens on `.mo-radio-button`, unlayered, and the system tokens on `:root`; it never sets a current-value token (`--mo-comp-radio-button-paint-*`), and it may replace the part with its own `ui/RadioButton.tsx` (token pattern rule 8; skill `theme`). An app draws radio buttons with `@theme/ui/RadioButton` only [`docs/app-contract.md`, *The theme's UI components by name*].
- Where a choice sits in a list row beside a switch or checkbox, see [switch.md](switch.md) for a setting that is on or off.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/radio-button/overview, /specs, /guidelines, /accessibility · MWG: forms · Every site: gets the same parts and tokens; a theme changes a radio button by setting its M3 tokens on `.mo-radio-button`.
