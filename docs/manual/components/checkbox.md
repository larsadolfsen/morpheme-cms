# Checkbox

A checkbox lets a person select one or more items from a list, or turn an item on or off. The CMS's part is `Checkbox` (`theme/ui/Checkbox.tsx`).

## Overview

- **Use checkboxes when several options can be selected from a list.** They show that the options belong together and take less room than switches [M3: checkbox/guidelines, Usage].
- Use a checkbox to select one or more options from a list, show a list with sub-selections, turn an item on or off on a desktop, or group similar options [M3: checkbox/guidelines, Usage].
- Choose between the three selection controls [M3: checkbox/guidelines, Alternate selection controls]:

| Control | Use it to |
| :--- | :--- |
| Checkbox | select several related options in a list |
| [Radio button](radio-button.md) | select one option in a list |
| [Switch](switch.md) | set a standalone or longer option, such as a setting |

- The label is easy to scan. A selected item is more prominent than an unselected one [M3: checkbox/overview].
- A checkbox has three states: unselected, selected and indeterminate. Each of them also has an error form [M3: checkbox/overview, Differences from M2; checkbox/specs, Color].
- M3 lists web as available [M3: checkbox/overview, Availability & resources].

## Specs

| Attribute | Value |
| :--- | :--- |
| Container size | 18dp |
| Container corner shape | 2dp |
| Unselected edge | 2dp, on-surface-variant (hovered, focused, pressed: on-surface) |
| Selected container | primary, no edge |
| Icon size | 18dp, centred |
| Icon colour | on-primary when selected; on-surface when unselected |
| Target size | 48dp |
| State layer | 40dp, full corner |
| Adjacent text label | on-surface, in every state, ticked or not |

[M3: checkbox/specs, Measurements and Color; tokens `md.comp.checkbox` in `docs/m3-tokens/`.]

- **State layers.** Hover 8%, focus 10%, pressed 10% [tokens `md.sys.state.*`]. The colour is primary when selected, on-surface when unselected and error in the error form. Pressed shows a ripple [M3: checkbox/specs, States].
- **Focus.** The indicator is 3dp, secondary, 2dp outside the container [tokens `md.comp.checkbox.focus.indicator.*`].
- **Disabled.** The container and its icon have 38% opacity. A selected disabled box is on-surface with a surface icon [tokens `md.comp.checkbox.*.disabled.*`].
- **Error.** An unselected box has an error edge; a selected box has an error container with an on-error icon. The state layer is error [tokens `md.comp.checkbox.*.error.*`].
- **Classes.** `mo-checkbox` is a `<label>` that holds the box and its text. The parts are `mo-checkbox__box`, `__input`, `__icon` (the tick), `__indeterminate-icon`, `__text`, `__label` and `__supporting`. Modifiers: `mo-is-error` and `mo-is-label-hidden`. `checkboxClass(error)` gives the classes to Astro markup [`theme/ui/Checkbox.tsx`; `docs/class-names.md`].
- **Tokens.** `--mo-comp-checkbox-container-size`, `-gap`, `-offset`, `-color`, `-label-weight`, `-supporting-color` and `-error`, declared in `theme/styles/tokens/{ui,base,material}/comp/checkbox.css` (`docs/theme-token-files.md`). A section on a colour sets the container to 18dp and the gap to 16dp.
- **Props** (`Checkbox`): `label` (required), `hideLabel`, `supporting`, `checked`, `indeterminate`, `error` (`true`, or the text under the name that says what is wrong), `className`. Other attributes (`name`, `value`, `required`, `onChange`, `data-…`) go to the `<input>`. In the editor, `Checkbox` in `src/ui.tsx` takes `label`, `hideLabel`, `hint`, `checked`, `indeterminate`, `onChange(checked)`, `tabIndex`.
- **Script.** The browser has `indeterminate` as a property, not an attribute. On the site `theme/ui/checkbox.script.ts` sets it from `data-indeterminate`; the editor part sets it itself.

## Guidelines

- **Use the part.** Use `Checkbox` from `@theme/ui/Checkbox` or, in the editor, `Checkbox` from `src/ui.tsx`. Never draw a box with your own markup or CSS [skill `developer`, *The hard rule: no own components*].
- **One label, one target.** The text and the box are one `<label>`: a click on the text or the box selects. The label is the 48dp target, and the box and name stand where they would without it [M3: checkbox/accessibility, Interaction & style; checkbox/specs, Measurements].
- **Parent and child.** A parent checkbox selects all its children. If the parent is unchecked, all children are unchecked. If some, not all, children are checked, the parent is indeterminate; checking an indeterminate parent checks all children [M3: checkbox/guidelines, Behavior; checkbox/accessibility, Interaction & style].
- **Independent children.** A child can be selected or unselected whatever the state of the others in its group [M3: checkbox/accessibility, Interaction & style].
- **On and off.** A checkbox that turns something on or off acts at once. It does not wait for a *Save* [M3: checkbox/guidelines, Behavior].
- **Wide windows.** On an expanded breakpoint, a side sheet can group the checkboxes with the actions that belong to them [M3: checkbox/guidelines, Responsive layout].
- **No density by default.** A checkbox is never made denser than 48 × 48 CSS pixels. A denser layout is a choice the person makes, such as a theme or a layout switch; its controls stay 48 × 48 [M3: checkbox/accessibility, Avoid applying density by default].
- **Hidden label.** `hideLabel` is only for a box in a bar that names it. A screen reader reads the label; the box is still a 48dp target [`theme/ui/Checkbox.tsx`; M3: checkbox/specs, Measurements].
- **Error.** With `error` as text, the line under the name says what is wrong, and the box points to it with `aria-describedby`, so a screen reader reads both [`theme/ui/Checkbox.tsx`].
- **Words.** The label names the option, in the active voice and without filler [CLAUDE.md, *Word choice*; M3 Global writing: Word choice]. A switch or a status is not a checkbox's label: use [Switch](switch.md) with `On` and `Off`.
- **In a list.** A selection box in a list row is a `Checkbox` whose gap and offset are 0; the row is the target [`theme/ui/List.tsx`; `theme/styles/tokens/ui/comp/checkbox.css`].
- **Colour.** Never a fixed colour: the box takes the theme's roles. A section on a colour remaps them [CLAUDE.md, *Colours in editor-drawn block parts*].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Indeterminate.** M3 prints an indeterminate box with a dash. The part sets the browser's `indeterminate` and draws `__indeterminate-icon`, but the Material theme (`theme/styles/material/fields.css`) has no rule that shows the dash or the primary container for it, and the base theme hides the icon. The page states M3's three states [M3: checkbox/overview; `theme/styles/ui/checkbox.css`].
- **Focus and pressed state layers.** The Material theme draws a hover state layer (`mo-checkbox:hover`), a 3dp focus indicator and a 38% disabled box. It does not draw the 10% focus and pressed state layers, the on-surface edge when hovered, focused or pressed, or the ripple. The page states M3's states [M3: checkbox/specs, States; `theme/styles/material/fields.css`].
- **Error.** The code draws an error ring (a 2px outline, 1px outside the box) and colours the line under the name. M3 prints an error edge on an unselected box and an error container on a selected one, with no ring. The page states M3's colours [M3: checkbox/specs, Color; `theme/styles/ui/checkbox.css`].

## Open

- **The line under the name (`supporting`).** `Checkbox` draws a supporting line under the label (and the error's text). M3's checkbox page prints no such part. No document says whether it stays [`theme/ui/Checkbox.tsx`; M3: checkbox/guidelines, Anatomy prints only a container and an icon].
- **Keyboard keys.** M3's checkbox accessibility page prints a keyboard table whose rows are those of chips ("Moves focus to enabled chip or chip group", "Backspace or Delete removes … input chip"). It is left off this page. The part is a native `<input type="checkbox">`, which takes Tab to move focus and Space to toggle [M3: checkbox/accessibility, Keyboard navigation].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/checkbox/overview, /specs, /guidelines, /accessibility · MWG: none · Every site: gets the same box, states and 48dp target; a theme sets the checkbox's M3 tokens, and content decides the labels.
