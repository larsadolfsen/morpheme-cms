# Date picker

The markup, classes, and tokens of a date picker

## Example

The HTML of a docked date picker for when a post is published:

```html
<div class="mo-date-picker mo-is-docked">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Publish on</span>
    <input class="mo-outlined-text-field__input" inputmode="numeric" value="12/24/2026" aria-describedby="date-format">
  </label>
  <p id="date-format" class="mo-outlined-text-field__supporting">MM/DD/YYYY</p>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Date picker: `mo-date-picker`<br>Modal date input: `mo-date-input` |
| Variant classes | Docked date picker: `mo-is-docked`<br>Modal date picker and modal date input: `mo-is-modal` |
| Tokens | `--mo-comp-date-picker-docked-*`, `--mo-comp-date-picker-modal-*`, `--mo-comp-date-input-modal-*` |

## Markup

Every date picker has a text field, so a date can always be typed. The calendar is a `grid`, and each day a `gridcell` with its full date as its name:

```html
<button type="button" role="gridcell" aria-selected="true" aria-label="Thursday, December 24, 2026">24</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/date-pickers/specs) of date pickers in Material 3

## What's missing

None.

## Open questions

None.
