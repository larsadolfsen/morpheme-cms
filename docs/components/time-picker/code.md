# Time picker

The markup, classes, and tokens of a time picker

## Example

The HTML of an input time picker:

```html
<div class="mo-time-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Dial time picker: `mo-time-picker`<br>Input time picker: `mo-time-input`<br>Scroll time picker: `mo-time-picker` |
| Variant classes | Scroll time picker: `mo-is-scroll` |
| Tokens | `--mo-comp-scroll-field-*`, `--mo-comp-time-input-*`, `--mo-comp-time-picker-*` |

## Markup

A time picker is a `group` named by what it sets. Each field has its own name, and a 12-hour picker has AM and PM as a radio group:

```html
<div role="radiogroup" aria-label="AM or PM">
  <button type="button" role="radio" aria-checked="true">AM</button>
  <button type="button" role="radio" aria-checked="false">PM</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/time-pickers/specs) of time pickers in Material 3

## What's missing

None.

## Open questions

None.
