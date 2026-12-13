# Divider

The markup, classes, and tokens of a divider

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-divider` |
| Tokens | `--mo-comp-divider-*` |

## Markup

A divider that separates groups is an `hr` element. A divider that only decorates is a `div` hidden from screen readers:

```html
<hr class="mo-divider">
<hr class="mo-divider mo-is-vertical" aria-orientation="vertical">
```

## Tokens

To change the divider in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.divider.json`.

```css
:root {
  --mo-comp-divider-thickness: 1px;
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/divider/specs) of dividers in Material 3

## What's missing

None.

## Open questions

None.
