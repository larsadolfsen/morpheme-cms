# Date pickers

A date picker lets a person pick a date or a range of dates. The CMS's part is `DatePicker`: a text field to type a date in, with a calendar button that opens the picker.

## Overview

- Date pickers "let people select a date or range of dates". Three variants: docked (a calendar that drops down from the text field), modal (a calendar in a dialog) and modal input (a dialog to type a date) [M3: date-pickers/guidelines, Usage].
- Use the docked picker on medium and expanded windows and the modal picker on compact windows. A docked picker suits dates near and far, because the field and the calendar both work [M3: date-pickers/guidelines, Usage and Compact breakpoint].
- Do not use a modal picker for dates far in the past or future, such as a birth date: use the modal input or the docked picker [M3: date-pickers/guidelines, Modal date picker, Behavior].
- A range (a start and an end date) is a modal picker [M3: date-pickers/guidelines, Date range selection; code: `DatePicker.tsx`, "a range is always modal"].
- Where a date needs no calendar, a text field with a hint is enough [M3: date-pickers/guidelines, Modal date input].
- A picker never scales up with the window: its size is fixed [M3: date-pickers/guidelines, Responsive layout].
- A time of day: [time-pickers.md](time-pickers.md). The dialog that holds a modal picker: [dialogs.md](dialogs.md).

## Specs

| Part | Docked | Modal |
| :--- | :--- | :--- |
| Container | 360dp wide, 456dp high, 16dp corners | 360dp wide, 524dp high, 28dp corners |
| Day | 48dp container, circular | 40dp container, circular |
| Today | 1dp outline | 1dp outline |
| Header | 64dp | 120dp (128dp for a range) |
| Headline | none | headline large, 32pt over 40pt |
| Year (list) | 48dp menu rows | 72dp by 36dp, label 16pt |
| Month menu button | 40dp high, 18dp icon, label 14pt | month and year as a menu button |
| Day and weekday labels | 16pt over 24pt | 16pt over 24pt |
| Elevation | level 3 | level 3 |

[M3: date-pickers/specs; tokens `md.comp.date-picker.docked.*`, `.modal.*`, `md.comp.date-input.modal.*` in `docs/m3-tokens/`.]

- Colour: container surface container high; selected day primary with on primary; today primary outline; unselected days on surface; weekdays and supporting text on surface variant; a range's days between are a band, its ends are selected [M3: date-pickers/specs, colour roles].
- Touch targets: every element has a target of at least 48x48dp [M3: date-pickers/accessibility, Interaction and style].
- Class names: `mo-date-picker__field` (the text field), `__field-button` (the calendar button), `mo-date-picker` with `mo-is-docked` or `mo-is-dialog`, `__popover`, `__header`, `__headline`, `__supporting-text`, `__controls`, `__menu-button`, `__grid`, `__weekday`, `__cell`, `__day`, `__years`, `__year`, `__menu`, `__menu-item`, `__input`, `__actions` (`docs/class-names.md`).
- Tokens (`theme/styles/tokens/material/comp/date-picker.css`): `--mo-comp-date-picker-docked-container-shape`, `-docked-date-container-shape`, `-supporting-color`, `-menu-button-text`, `-day-hover`, `-range-surface`. Also read by `theme/styles/ui/pickers.css`: `--mo-comp-date-picker-width`, `-day-size`, `-day-text`, `-weekday-text`, `-today-text`, `-today-line`, `-selected-surface`, `-selected-text`, `-range-text`, `-headline-size`, `-headline-weight`, `-docked-shadow` [token pattern rules 3 to 7].
- Props (`theme/ui/DatePicker.tsx`): `label`, `name` (a hidden input a form sends the day in, as ISO `2026-11-02`), `endName` (the last day of a range), `value`, `endValue`, `kind` (`docked` default, `modal`), `range`, `min` and `max` (the first and last day that can be picked), `supporting` (else the date's format), `error`, `required`, `texts`, `onChange`; `id` and the rest go on the field's input. The field shows the date in the language's order (`02.11.2026`).
- The picker is drawn by `DatePickerContainer.tsx`, built on the theme's `Dialog`, `IconButton`, `Button` and `TextField`; `datePicker.script.ts` opens it on the site. Its fixed texts come from `datePickerTexts()` in `@site/texts`, or from `texts`.

## Guidelines

- Use `DatePicker` from `@theme/ui/DatePicker` on the site; in the editor use `DatePicker` or `DateTimeField` (a day and a time, saved as `2026-03-01T12:00`) from `src/ui.tsx`. Never write a calendar yourself [skill `developer`, *The hard rule*].
- A person can always type the date. Format it after Enter or when the field is left, never with an input mask while typing, and accept dashes, spaces, slashes, dots and a leading zero. The calendar button is its own tab stop, and the only way into the picker [M3: date-pickers/accessibility, Date entry methods and Accessible date input].
- The modal picker has an edit icon that switches to the modal input, and the input has a calendar icon back [M3: date-pickers/guidelines, Modal date input, Behavior].
- A modal picker is confirmed with `OK` and dismissed with `Cancel`, text buttons at the end; a tap outside also dismisses it [M3: date-pickers/guidelines, Appearing and disappearing; owner, 27 Nov 2026: "buttons follow Material 3"; `docs/material-deviations.md` TB4].
- Days outside `min` and `max` cannot be picked [code: `DatePicker.tsx`].
- The picker's days keep their size at every density step: it is a single focused task, not rows to scan [`docs/material-deviations.md` DN1; M3: date-pickers/accessibility, "Increasing density would negatively impact accessibility"].
- Store a calendar date as a plain date with no time zone (`2026-11-02`), never as an instant: the day must read the same in every place [MWG: capture-location-agnostic-data].
- A theme sets the date picker's M3 tokens on `:root` and may replace `ui/DatePicker.tsx` with the same props; an app draws date fields with `@theme/ui/DatePicker` only [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/date-pickers/overview, /specs, /guidelines, /accessibility · MWG: capture-location-agnostic-data · Every site: gets the same field, docked and modal pickers and the same ISO value; a theme changes the look through the M3 tokens, and an app sets `label`, `name`, `min` and `max` only.
