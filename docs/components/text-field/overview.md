# Text field

A text field is where you type a value, like a page's title

- Use a text field for a value that people type
- Two variants: filled, outlined
- In the editor, text fields hold every field you type in
- A text field menu opens a menu of choices from a field

## Variants

There are two text field variants. Each reads the same data, so the variant you use depends on style alone.

| Variant |
| :--- |
| [Filled text field](filled.md) |
| [Outlined text field](outlined.md) |

## When to use a text field

1. Use a text field for a short value, such as a title or an email
2. Use a [menu](../menu/overview.md) with a text field menu when the value comes from a list of choices
3. Use a [radio button](../radio-button/overview.md) or a [checkbox](../checkbox/overview.md) when the choices are few and should be visible
4. Use a [slider](../slider/overview.md) for a value in a range

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Container | The filled or outlined surface |
| Label | The name of the field, which moves above the text when it has a value |
| Input | The text the person types |
| Supporting text | A hint below the field |
| Trailing icon | An icon button, such as Show password |

## Example

An outlined text field for a page's title:

```html
<label class="mo-outlined-text-field">
  <span class="mo-outlined-text-field__label">Title</span>
  <input class="mo-outlined-text-field__input" name="name" value="Vegan lasagne">
</label>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/text-fields/overview), [Specs](https://m3.material.io/components/text-fields/specs), [Guidelines](https://m3.material.io/components/text-fields/guidelines), and [Accessibility](https://m3.material.io/components/text-fields/accessibility) of text fields in Material 3

## What's missing

None.

## Open questions

None.
