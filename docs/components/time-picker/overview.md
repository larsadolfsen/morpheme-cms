# Time picker

Time pickers help people select and set a specific time.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-time-picker` |
| Variant classes | Scroll time picker: `mo-is-scroll`<br>Input time picker: `mo-is-input`<br>Dial time picker: `mo-is-dial` |
| Tokens | `--mo-comp-scroll-field-*`, `--mo-comp-time-input-*`, `--mo-comp-time-picker-*` |

## Example

The HTML of an input time picker:

```html
<div class="mo-time-picker mo-is-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/time-pickers/overview):

- Use a scroll time picker inline, and a dial time picker in a modal. Let people switch to the input time picker to type the time.
- Use a time picker only for hours and minutes.

## Variants

| Variant |
| :--- |
| [Scroll time picker](scroll.md) |
| [Input time picker](input.md) |
| [Dial time picker](dial.md) |

## Where Morpheme uses it

- **Editor:** Only the parts gallery shows a time picker. No field of the editor uses it yet.

## Markup

A time picker is a `group` named by what it sets. Each field has its own name, and a 12-hour picker has AM and PM as a radio group:

```html
<div role="radiogroup" aria-label="AM or PM">
  <button type="button" role="radio" aria-checked="true">AM</button>
  <button type="button" role="radio" aria-checked="false">PM</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- Tab and Shift+Tab move through the hour, the minute, and AM or PM.
- The up and down arrow keys change the value in a scroll field, and Space or Enter chooses it.
- The dial reads its value with the hour out of 12 or 24, in `aria-valuetext`.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every field in a time picker.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/time-pickers/overview), [Specs](https://m3.material.io/components/time-pickers/specs), [Guidelines](https://m3.material.io/components/time-pickers/guidelines), and [Accessibility](https://m3.material.io/components/time-pickers/accessibility) of time pickers in Material 3

## Notes

- The code also places the time picker inline or horizontal, with `mo-is-inline` and `mo-is-horizontal` (`theme/ui/TimePickerContainer.tsx`).
