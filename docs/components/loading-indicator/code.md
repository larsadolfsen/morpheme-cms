# Loading indicator

The markup, classes, and tokens of a loading indicator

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

To change the loading indicator in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.loading-indicator.json`.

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

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/loading-indicator/specs) of loading indicators in Material 3

## What's missing

None.

## Open questions

None.
