# Text field

The markup, classes, and tokens of a text field, and how to use and extend them in an app or a theme

## Example

The HTML of an outlined text field:

```html
<label class="mo-text-field mo-text-field--outlined">
  <span class="mo-text-field__label">Title</span>
  <input class="mo-text-field__input" name="name" value="Vegan lasagne">
</label>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Filled text field: `mo-text-field mo-text-field--filled`<br>Outlined text field: `mo-text-field mo-text-field--outlined` |
| Variant classes | None |
| Tokens | `--mo-comp-filled-text-field-*`, `--mo-comp-outlined-text-field-*` |

## Markup

A text field is an `input`, or a `textarea` for more than one line, with its label in a `label`. Supporting text and errors are tied to it with `aria-describedby`:

```html
<label class="mo-text-field mo-text-field--outlined">
  <span class="mo-text-field__label">Address</span>
  <input class="mo-text-field__input" name="url" aria-invalid="true" aria-describedby="url-error">
</label>
<p id="url-error" class="mo-text-field__supporting" role="alert">Start the address with a /.</p>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a text field in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `label` with `mo-text-field mo-text-field--filled` or `mo-text-field mo-text-field--outlined`
2. Put the name in a `span` with the `mo-text-field__label` class, and the `input` with its `mo-text-field__input` class
3. Add supporting text in a `p` with the `mo-text-field__supporting` class, and point to it with `aria-describedby`
4. Give an error message the `alert` role

## Use a text field in a theme

A theme changes a text field by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the text field, from the variant pages
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-filled-text-field-container-color: var(--mo-sys-color-surface-container-high);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/text-fields/specs) of text fields in Material 3

## What's missing

None.

## Open questions

None.
