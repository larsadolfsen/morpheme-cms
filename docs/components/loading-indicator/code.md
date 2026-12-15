# Loading indicator

The markup, classes, and tokens of a loading indicator, and how to use and extend them in an app or a theme

## Example

The HTML of a loading indicator while the editor loads a site's colors:

```html
<span class="mo-loading-indicator" role="progressbar" aria-label="Loading colors"></span>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-loading-indicator` |
| Tokens | `--mo-comp-loading-indicator-*` |

## Markup

A loading indicator has the `progressbar` role with no value, so a screen reader reads it as busy. A contained one has the `mo-loading-indicator__contained` container:

```html
<span class="mo-loading-indicator mo-loading-indicator__contained" role="progressbar" aria-label="Refreshing page"></span>
```

## Tokens

To change the loading indicator in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.loading-indicator`.

```css
:root {
  --mo-comp-loading-indicator-active-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-loading-indicator-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-loading-indicator-contained-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-loading-indicator-contained-active-indicator-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-loading-indicator-active-indicator-size: 38px;
  --mo-comp-loading-indicator-container-height: 48px;
  --mo-comp-loading-indicator-container-width: 48px;
  --mo-comp-loading-indicator-container-shape: var(--mo-sys-shape-corner-full);
}
```

## Use a loading indicator in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Render a `span` with `mo-loading-indicator` and `role="progressbar"`
2. Name what loads in `aria-label`, like "Loading colors"
3. Show it only while something loads, and remove it when it is done

## Use a loading indicator in a theme

A theme changes a loading indicator by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the loading indicator, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-loading-indicator-active-indicator-color: var(--mo-sys-color-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/loading-indicator/specs) of loading indicators in Material 3

## What's missing

None.

## Open questions

None.
