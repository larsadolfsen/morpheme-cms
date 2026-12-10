# Time pickers

A time picker lets a person enter a time of day, hours and minutes. The CMS's part is `TimePicker`: a text field to type a time in, with a clock button that opens the picker in a dialog; the same picker can be drawn inline.

## Overview

- Time pickers "enter a specific time value, usually hours and minutes". Use one only when any time down to the minute can be chosen. For preset times or intervals use a button group, a menu or a combo box [M3: time-pickers/guidelines, Usage and Alternate time selection components].
- Three kinds [M3: time-pickers/overview and guidelines, Usage]:
  - Scroll: hours and minutes in scroll fields. The compact choice, best inline so the page stays in view. Added by Material 3 Expressive.
  - Input: a time typed with the keyboard, inline or modal.
  - Dial: a clock face, the most engaging and the biggest, in a modal only. Avoid it for fine times such as milliseconds.
- Place a time picker inline whenever possible, so the surrounding content stays visible. In a menu or a modal dialog only when inline does not fit. Modals "should be used rarely" [M3: time-pickers/guidelines, Placement].
- Every dial and scroll picker toggles to the input picker with a keyboard icon button, and back with a clock icon (dial) or a swipe icon (scroll). Never remove the toggle without another way to switch [M3: time-pickers/guidelines, Toggling to input selector and Input toggle button].
- The picker follows the 12-hour or 24-hour setting: 12-hour shows an AM and PM selector and one ring of numbers; 24-hour has no AM and PM and a second, inner ring for 12 to 23 [M3: time-pickers/guidelines, 24-hour time selection].
- A date: [date-pickers.md](date-pickers.md). The dialog that holds a modal picker: [dialogs.md](dialogs.md).

## Specs

| Part | Value |
| :--- | :--- |
| Container (modal) | 28dp corners, elevation level 3, 24dp padding |
| Time selector box | 96dp wide, 80dp high (input field 72dp high), 8dp corners; 24-hour vertical 114dp wide |
| Time label | 57pt over 64pt; the separator the same |
| Period selector (AM, PM) | vertical 52dp by 80dp; horizontal 216dp by 38dp; 8dp corners, 1dp outline; label 16pt over 24pt |
| Clock dial | 256dp across, labels 16pt over 24pt |
| Dial hand | handle 48dp, centre 8dp, track 2dp |
| Headline | 12pt over 16pt |

[M3: time-pickers/specs, Measurements; tokens `md.comp.time-picker`, `md.comp.time-input` in `docs/m3-tokens/`.]

- Orientation: the dial sits under the boxes (vertical, the default on a phone) or beside them (horizontal); a horizontal one swaps in when the window is wider than it is high and low. A dial picker never scrolls [M3: time-pickers/guidelines, Adaptive design; code: `TimePicker.tsx`].
- Targets: every dial number, the AM and PM buttons and the input toggle have a target of at least 48x48dp, and an inactive scroll value at least 48dp high [M3: time-pickers/accessibility, Targets].
- Colour: when you change colours, active and inactive values keep their contrast with the scroll field's background [M3: time-pickers/guidelines, Customization, Color].
- Class names: `mo-time-picker__field` and `__field-button`; `mo-time-picker` with `mo-is-dialog`, `mo-is-horizontal`, `mo-time-picker__12h`; parts `__headline`, `__selector`, `__box`, `__separator`, `__dial`, `__dial-hand`, `__dial-knob`, `__dial-number`, `__input`, `__text-field`, `__error`, `__period`, `__period-button`, `__actions` (`docs/class-names.md`).
- Tokens (`theme/styles/tokens/material/comp/time-picker.css`): `--mo-comp-time-picker-headline-color`, `-box-radius`, `-box-surface`, `-box-selected-surface`, `-box-selected-text`, `-dial-surface`. Also read by `theme/styles/ui/pickers.css`: `--mo-comp-time-picker-width`, `-horizontal-width`, `-horizontal-gap`, `-box-width`, `-box-height`, `-box-font-size`, `-box-weight`, `-box-text`, `-dial-size`, `-dial-text`, `-dial-knob`, `-hand`, `-hand-text`, `-period-*` [token pattern rules 3 to 7].
- Props (`theme/ui/TimePicker.tsx`): `label`, `name` (a hidden input a form sends the time in, as `hh:mm`), `value`, `timeFormat` (`24h` default, `12h`), `kind` (`dial` default, `scroll`), `inline` (draws the scroll picker in the page with no field, button or dialog), `orientation`, `supporting` (else the time's format), `error`, `required`, `texts`, `onChange`. The scroll fields are the theme's `ScrollField` (`theme/ui/ScrollField.tsx`), the picker is drawn by `TimePickerContainer.tsx`, and `timePicker.script.ts` opens it on the site.

## Guidelines

- Use `TimePicker` from `@theme/ui/TimePicker` on the site; in the editor use `TimePicker` or `DateTimeField` from `src/ui.tsx`, which sets `timeFormat` from the editor's language. Never write a clock yourself [skill `developer`, *The hard rule*].
- A person can always type the time: the field takes it directly, and the picker's input mode is part of the component [M3: time-pickers/accessibility, Interaction and style].
- A modal picker is confirmed with `OK` and dismissed with `Cancel`, text buttons at the end [M3: dialogs/guidelines, Basic dialog; owner, 27 Nov 2026: "buttons follow Material 3"; `docs/material-deviations.md` TB4].
- Keys: Tab moves to the next control, arrow keys move between hours or minutes once one is selected and between AM and PM when that group has focus, up and down move to the previous or next value in a scroll field, Space and Enter activate [M3: time-pickers/accessibility, Keyboard navigation].
- Store a time of day as a plain time with no time zone (`14:30`), never as an instant: it must read the same in every place [MWG: capture-location-agnostic-data].
- A day and a time together are `DateTimeField`: the day's `DatePicker` and the `TimePicker` side by side, saved as `2026-03-01T12:00`; a day with no time is at midnight, a time with no day is none [code: `src/ui.tsx`].
- A theme sets the time picker's M3 tokens on `:root` and may replace `ui/TimePicker.tsx` with the same props; an app draws time fields with `@theme/ui/TimePicker` only [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/time-pickers/overview, /specs, /guidelines, /accessibility · MWG: capture-location-agnostic-data · Every site: gets the same field, dial and scroll pickers and the same `hh:mm` value; a theme changes the look through the M3 tokens, and an app sets `label`, `name`, `timeFormat` and `kind` only.
