# Date picker

A date picker fills a date field in the editor from a calendar or by typing

- Use a date picker to fill a date field
- Three variants: docked, modal, modal input
- The editor uses it for every date field
- Dates are stored as ISO 8601, like `2026-12-01`

## Variants

There are three date picker variants. Each sets the same date, so the variant you use depends on the screen and how people enter it.

| Variant |
| :--- |
| [Docked date picker](docked.md) |
| [Modal date picker](modal.md) |
| [Modal date input](modal-input.md) |

## When to use a date picker

1. Use a docked date picker for a date next to a field on a wide screen
2. Use a modal date picker for a calendar over the page on a phone
3. Use a modal date input when people know the date and can type it
4. Use a [time picker](../time-picker/overview.md) for a time

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Field | A text field where the date can always be typed |
| Calendar | The days of a month, to choose from |
| Header | The month and year, with controls to change them |

## Example

A docked date picker for when a post is published:

```html
<div class="mo-date-picker mo-date-picker--docked">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Publish on</span>
    <input class="mo-outlined-text-field__input" inputmode="numeric" value="12/24/2026" aria-describedby="date-format">
  </label>
  <p id="date-format" class="mo-outlined-text-field__supporting">MM/DD/YYYY</p>
</div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/date-pickers/overview), [Specs](https://m3.material.io/components/date-pickers/specs), [Guidelines](https://m3.material.io/components/date-pickers/guidelines), and [Accessibility](https://m3.material.io/components/date-pickers/accessibility) of date pickers in Material 3

## What's missing

None.

## Open questions

None.
