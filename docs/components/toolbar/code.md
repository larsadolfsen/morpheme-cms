# Toolbar

The markup, classes, and tokens of a toolbar, and how to use and extend them in an app or a theme

## Example

The HTML of a docked toolbar:

```html
<div class="mo-toolbar mo-toolbar--docked" role="toolbar" aria-label="Book">
  <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
  <a class="mo-button mo-button--outlined" href="tel:+4512345678">Call</a>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-toolbar` |
| Variant classes | Docked toolbar: `mo-toolbar--docked`<br>Floating toolbar: `mo-toolbar--floating` |
| Tokens | `--mo-comp-toolbar-docked-*`, `--mo-comp-toolbar-standard-*`, `--mo-comp-toolbar-floating-*` |

## Markup

A toolbar has the `toolbar` role and a name:

```html
<div class="mo-toolbar mo-toolbar--floating" role="toolbar" aria-label="Text">…</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a toolbar in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `div` with `mo-toolbar`, `mo-toolbar--docked` or `mo-toolbar--floating`, `role="toolbar"`, and a name with `aria-label`
2. Put the controls inside, as [buttons](../button/overview.md) or [icon buttons](../icon-button/overview.md)
3. Keep the actions to what acts on what's on screen

## Use a toolbar in a theme

A theme changes a toolbar by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from the variant page's token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-toolbar-docked-container-color: var(--mo-sys-color-surface-container-high);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/toolbars/specs) of toolbars in Material 3

## What's missing

None.

## Open questions

None.
