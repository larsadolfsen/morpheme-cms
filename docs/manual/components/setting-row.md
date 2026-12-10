# Setting row

A setting row is one line of a settings screen: the setting's name, a line under it that says what it does, and at the right whatever sets it. M3 has no page for it; it is a CMS part built from M3's list item.

## Overview

**Built from:** M3's *Lists* (the row is a list item: label text and supporting text, with a control in the trailing slot) and M3's *Switch* ([switch](switch.md)), which is the control most rows hold. M3 says "Trailing slots can contain: Elements: Checkbox, icon, icon button, radio button, or switch" and "Use only one selection interaction per list item". Level of the order of priority: 1 for the row's list measurements (M3 prints an Expressive list and calls the baseline list "Not recommended"), 2 for the switch (M3 prints no Expressive switch); the row itself, and the choice at the right of `MenuRow`, are the CMS's own, because M3 prints no setting row and its trailing slot does not list a menu field.

- Use a row for one setting on a settings screen: a switch for on and off, a small choice menu for a few options.
- Use a switch in the row for a setting whose effect starts at once; use `MenuRow` for a setting with a few named choices [M3: switch/guidelines; lists/specs, trailing slots].
- Put no frame, border, background or ring around a row. A row stands in the screen's own surface, one under the other, like the rows of a list [CLAUDE.md; `SwitchRow` in `src/ui.tsx`: "Never in a frame or a card"].

[Source: https://m3.material.io/components/lists/specs, https://m3.material.io/components/switch/overview]

## Specs

Files: `theme/ui/SettingRow.tsx`, the rules in `theme/styles/ui/switch.css`, the token in `theme/styles/tokens/material/comp/setting.css`. Exports: `SiteSettingRow` from `src/themeUi.ts` for the editor's own parts; `SwitchRow` and `MenuRow` from `src/ui.tsx` for a screen; the theme imports `SettingRow` from `@theme/ui/SettingRow`. A screen uses `SwitchRow` or `MenuRow`, never `SiteSettingRow` directly.

| Item | Value |
| :--- | :--- |
| Props of `SettingRow` | `label` (the name; without it only `children` show), `supporting` (the line under it), `as` (the element: `label` for a switch, so a click anywhere switches it; `div` otherwise), `className`, `children` (what sets it) |
| Props of `SwitchRow` | `label`, `hint` (the supporting line), `selected`, `disabled`, `onChange(checked)`; it draws the theme's switch with `icons="both"` |
| Props of `MenuRow` | `label`, `hint`, `value`, `options`, `disabled`, `onChange`; the choice is a small outlined select that opens its options under it, on a phone in a sheet titled with the name, the chosen one checked |
| Classes | `mo-setting-row`, inside it `mo-setting-row__text` holding `mo-setting-row__label` and `mo-setting-row__supporting`; `mo-setting-list` on the screen's group of rows (`mo-setting-list__action` on a button after the rows) |
| Layout | one flex line, items centred; the text takes the free width (`flex: 1`); what sets the row is centred on it |
| Gap before the control | 16 dp (`--mo-comp-setting-row-gap`), M3's "label left padding 16dp" / "trailing left padding 16dp" |
| Name | the list item's label type (`--mo-comp-list-item-headline-*`, body large), weight `--mo-comp-setting-row-label-weight` (the body large weight) |
| Supporting line | body medium, in M3's supporting text colour, on surface variant (`--mo-comp-setting-row-supporting-color`) |
| Row height in `mo-setting-list` | one line: the list item height, 56 dp, plus the density step, never under the target size (`--mo-sys-target-size`); with a supporting line: 72 dp, with the same density step and floor; vertical padding 10 dp (`--mo-comp-list-list-item-top-space`) |
| Target | the whole row of a switch is one `<label>`, so the target is the row |

M3's text omits: the setting row itself (every value above is the list item's, as declared in `theme/styles/tokens/material/comp/list.css`, or the CMS's, as declared in the files above), the density step of a settings row, and the size of the small select.

## Guidelines

1. **Use the screen's parts.** Write `SwitchRow` or `MenuRow` and give them the name and the hint; never write the row's markup or the switch's `<input>` yourself [skill `developer`; `src/ui.tsx`].
2. **Name the setting, never its state.** The label says what the setting is (`Promotion`, `Internal links`), not `Activated`; the switch's handle shows on and off [CLAUDE.md, *Word choice*].
3. **Say what it does in the hint.** A short supporting line under the name; leave it out when the name says enough. A row with a hint is 72 dp, one without 56 dp [M3: lists/specs, list item heights].
4. **One control per row.** The trailing slot holds one switch, or one select; never a switch and a button together [M3: lists/specs, "Use only one selection interaction per list item"].
5. **Group the rows in `mo-setting-list`.** The rows follow the layout density and keep the target size, and they stand apart by the list item's padding [M3: lists/specs, "Use standard list item padding"].
6. **A switch that sits in a list item is not a setting row.** The list item (`mo-list__item-control`) holds the space and sets the switch's gap to zero; read [switch](switch.md).
7. **A theme restyles it through tokens.** A theme sets `--mo-comp-setting-row-*` and the list's `--mo-comp-list-*` tokens; it does not replace the rows' classes.
8. **On the site, the switch is the row.** `Switch` from `@theme/ui/Switch` is itself a `SettingRow` (name, supporting line, track), so a site or an app that draws a switch gets the same row.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/lists/specs, https://m3.material.io/components/switch/overview · MWG: none read · Every site: every site, theme and app gets the same rows, tokens and heights; a theme changes them through its `--mo-comp-setting-row-*` and `--mo-comp-list-*` tokens.
