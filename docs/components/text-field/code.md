# Text field

The markup, classes, and tokens of a text field

## Example

The HTML of an outlined text field:

```html
<label class="mo-outlined-text-field">
  <span class="mo-outlined-text-field__label">Title</span>
  <input class="mo-outlined-text-field__input" name="name" value="Vegan lasagne">
</label>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Filled text field: `mo-filled-text-field`<br>Outlined text field: `mo-outlined-text-field` |
| Variant classes | None |
| Tokens | `--mo-comp-filled-text-field-*`, `--mo-comp-outlined-text-field-*` |

## Markup

A text field is an `input`, or a `textarea` for more than one line, with its label in a `label`. Supporting text and errors are tied to it with `aria-describedby`:

```html
<label class="mo-outlined-text-field mo-is-error">
  <span class="mo-outlined-text-field__label">Address</span>
  <input class="mo-outlined-text-field__input" name="url" aria-invalid="true" aria-describedby="url-error">
</label>
<p id="url-error" class="mo-outlined-text-field__supporting" role="alert">Start the address with a /.</p>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/text-fields/specs) of text fields in Material 3

## What's missing

None.

## Open questions

None.
