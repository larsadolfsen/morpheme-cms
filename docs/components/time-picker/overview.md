# Time picker

A time picker sets a time in a field, on a dial or by typing

- Use a time picker to set a time in a field
- Three variants: dial, input, scroll
- Only the editor's parts gallery shows it
- A form field with `componentType: TimePicker` stores the time

## Variants

There are three time picker variants. Each sets the same time, so the variant you use depends on how people enter it.

| Variant |
| :--- |
| [Scroll time picker](scroll.md) |
| [Input time picker](input.md) |
| [Dial time picker](dial.md) |

## When to use a time picker

1. Use an input time picker when people know the time and can type it
2. Use a dial time picker to choose a time visually on a touch screen
3. Use a scroll time picker to choose from a list of values
4. Use a [date picker](../date-picker/overview.md) for a date

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Fields | The hour, the minute, and AM or PM |
| Dial | A clock face on a dial time picker |
| Scroll fields | Lists of values on a scroll time picker |

## Example

An input time picker for a publish time:

```html
<div class="mo-time-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/time-pickers/overview), [Specs](https://m3.material.io/components/time-pickers/specs), [Guidelines](https://m3.material.io/components/time-pickers/guidelines), and [Accessibility](https://m3.material.io/components/time-pickers/accessibility) of time pickers in Material 3

## What's missing

None.

## Open questions

None.
