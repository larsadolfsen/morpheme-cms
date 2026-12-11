# Date picker

Date pickers let people select a date, or a range of dates.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-date-picker` |
| Variant classes | Docked date picker: `mo-is-docked`<br>Modal date picker: `mo-is-modal`<br>Modal date input: `mo-is-modal` `mo-is-input` |
| Tokens | `--mo-comp-date-picker-docked-*`, `--mo-comp-date-picker-modal-*`, `--mo-comp-date-input-modal-*` |

## Example

The HTML of a docked date picker for when a post is published:

```html
<div class="mo-date-picker mo-is-docked">
  <label class="mo-text-field mo-is-outlined">
    <span class="mo-text-field__label">Publish on</span>
    <input class="mo-text-field__input" inputmode="numeric" value="12/24/2026" aria-describedby="date-format">
  </label>
  <p id="date-format" class="mo-text-field__supporting">MM/DD/YYYY</p>
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/date-pickers/overview):

- Clearly show important dates, like today and the chosen date.
- Follow common patterns, like a calendar view.

## Variants

| Variant |
| :--- |
| [Docked date picker](docked.md) |
| [Modal date picker](modal.md) |
| [Modal date input](modal-input.md) |

## Where Morpheme uses it

- **Editor:** A date picker fills every date field, like when a post is published.

## Markup

Every date picker has a text field, so a date can always be typed. The calendar is a `grid`, and each day a `gridcell` with its full date as its name:

```html
<button type="button" role="gridcell" aria-selected="true" aria-label="Thursday, December 24, 2026">24</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A date can always be typed in the text field, without the calendar.
- In the calendar, the arrow keys move between days, Page Up and Page Down to the same day in the month before or after, Shift with Page Up or Page Down to the year before or after, and Home and End to the first and last day of the month.
- Enter chooses the focused date and closes the calendar, and Escape closes it without a change.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every day and control in a date picker.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/date-pickers/overview), [Specs](https://m3.material.io/components/date-pickers/specs), [Guidelines](https://m3.material.io/components/date-pickers/guidelines), and [Accessibility](https://m3.material.io/components/date-pickers/accessibility) of date pickers in Material 3
