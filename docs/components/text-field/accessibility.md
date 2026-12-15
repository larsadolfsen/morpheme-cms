# Text field

What a text field's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a text field's name is its label. A trailing icon button has its own name, like "Show password" or "Hide password"
- **Messages:** supporting text comes before error text in what a screen reader reads. An error message has the `alert` role
- **Errors after use:** a field shows its error only after the visitor has used it, with the CSS `:user-invalid`, not while the page loads. Required-field feedback follows the same rule
- **Keys:** Tab moves to the field
- **Forced colors:** under `forced-colors: active`, a text field keeps its outline or its bottom line in `CanvasText`, its error state shows the error icon and text, and the focus ring is `Highlight`

## Keep it when you extend it

A block or part built on the text field keeps these guarantees when it follows these rules:

1. Wrap the field in a `label`, so the name comes with it
2. Point to supporting text with `aria-describedby`
3. Give an error message the `alert` role
4. Give a trailing icon button its own name

```html
<label class="mo-outlined-text-field">
  <span class="mo-outlined-text-field__label">Title</span>
  <input class="mo-outlined-text-field__input" name="name" value="Vegan lasagne">
</label>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/text-fields/accessibility) of text fields in Material 3

## What's missing

None.

## Open questions

None.
