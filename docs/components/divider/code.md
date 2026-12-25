# Divider

The markup, classes, and tokens of a divider, and how to use and extend them in an app or a theme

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
<hr class="mo-divider mo-divider--vertical" aria-orientation="vertical">
```

## Tokens

To change the divider in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.divider`.

```css
:root {
  --mo-comp-divider-thickness: 1px;
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
}
```

## Use a divider in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read `divider` on the entry. See [Data](data.md)
2. When it is `true`, render an `hr` element with `mo-divider` above the entry's buttons
3. Use a `div` with `aria-hidden="true"` for a line that only decorates

## Use a divider in a theme

A theme changes a divider by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the divider, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-divider-color: var(--mo-sys-color-primary);
  --mo-comp-divider-thickness: 2px;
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
