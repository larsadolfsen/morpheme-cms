# Text field

Text fields let users enter text into a UI.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-text-field` |
| Variant classes | Filled text field: `mo-is-filled`<br>Outlined text field: `mo-is-outlined` |
| Tokens | `--mo-comp-filled-text-field-*`, `--mo-comp-outlined-text-field-*` |

## Example

The HTML of an outlined text field:

```html
<label class="mo-text-field mo-is-outlined">
  <span class="mo-text-field__label">Title</span>
  <input class="mo-text-field__input" name="name" value="Vegan lasagne">
</label>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/text-fields/overview):

- Make sure text fields look interactive.
- Show a field's state, like empty, filled, or in error, at a glance.
- Keep labels and error messages brief and easy to act on.

## Variants

| Variant |
| :--- |
| [Filled text field](filled.md) |
| [Outlined text field](outlined.md) |

## Where Morpheme uses it

- **Editor:** Text fields hold every field you type in, like a page's title and description. A text field menu opens a [menu](../menu/overview.md) of choices from a field.

## Markup

A text field is an `input`, or a `textarea` for more than one line, with its label in a `label`. Supporting text and errors are tied to it with `aria-describedby`:

```html
<label class="mo-text-field mo-is-outlined mo-is-error">
  <span class="mo-text-field__label">Address</span>
  <input class="mo-text-field__input" name="url" aria-invalid="true" aria-describedby="url-error">
</label>
<p id="url-error" class="mo-text-field__supporting" role="alert">Start the address with a /.</p>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A text field's name is its label. A trailing icon button has its own name, like "Show password" or "Hide password".
- Supporting text comes before error text in what a screen reader reads. An error message has the `alert` role.
- Tab moves to the field.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every text field.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/text-fields/overview), [Specs](https://m3.material.io/components/text-fields/specs), [Guidelines](https://m3.material.io/components/text-fields/guidelines), and [Accessibility](https://m3.material.io/components/text-fields/accessibility) of text fields in Material 3
