# Date picker

What a date picker's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Typing:** a date can always be typed in the text field, without the calendar
- **Calendar:** the arrow keys move between days, Page Up and Page Down to the same day in the month before or after, Shift with Page Up or Page Down to the year before or after, and Home and End to the month's first and last day
- **Choosing:** Enter chooses the focused date and closes the calendar, and Escape closes it without a change

## Keep it when you extend it

A block or part built on the date picker keeps these guarantees when it follows these rules:

1. Keep a text field in every date picker, so a date can be typed
2. Support the arrow keys, Page Up and Page Down, Home and End in the calendar
3. Let Enter choose and Escape close without a change
4. Say the date format in supporting text

```html
<div class="mo-date-picker mo-date-picker--docked">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Publish on</span>
    <input class="mo-outlined-text-field__input" inputmode="numeric" value="12/24/2026" aria-describedby="date-format">
  </label>
  <p id="date-format" class="mo-outlined-text-field__supporting">MM/DD/YYYY</p>
</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/date-pickers/accessibility) of date pickers in Material 3

## What's missing

None.

## Open questions

None.
