# Time picker

What a time picker's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Keys:** Tab and Shift+Tab move through the hour, the minute, and AM or PM
- **Scroll:** in a scroll field, Up and Down step through the values, and Space or Enter picks one
- **Dial:** the dial reads its value with the hour out of 12 or 24, in `aria-valuetext`

## Keep it when you extend it

A block or part built on the time picker keeps these guarantees when it follows these rules:

1. Give the hour, the minute, and AM or PM their own inputs with names
2. Group the inputs with a name that says what the time is for
3. Give the dial its value in `aria-valuetext`
4. Let a time always be typed

```html
<div class="mo-time-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/time-pickers/accessibility) of time pickers in Material 3

## What's missing

None.

## Open questions

None.
