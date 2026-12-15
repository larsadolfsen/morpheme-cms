# Progress indicator

The markup, classes, and tokens of a progress indicator, and how to use and extend them in an app or a theme

## Example

The HTML of a linear progress indicator while a site builds:

```html
<div class="mo-progress-indicator mo-is-linear" role="progressbar" aria-label="Publishing" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"></div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-progress-indicator` |
| Variant classes | Linear progress indicator: `mo-is-linear`<br>Circular progress indicator: `mo-is-circular` |
| Tokens | `--mo-comp-progress-indicator-*`, `--mo-comp-progress-indicator-linear-*`, `--mo-comp-progress-indicator-circular-*` |

## Markup

A progress indicator has the `progressbar` role, a name that says what's in progress, and its value in `aria-valuenow`:

```html
<div class="mo-progress-indicator mo-is-linear" role="progressbar" aria-label="Publishing"></div>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a progress indicator in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Render a `div` with `mo-progress-indicator`, `mo-is-linear` or `mo-is-circular`, and `role="progressbar"`
2. Name what is in progress in `aria-label`
3. Set `aria-valuemin`, `aria-valuemax`, and `aria-valuenow` for a known value, and leave `aria-valuenow` out for an indeterminate one

## Use a progress indicator in a theme

A theme changes a progress indicator by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the progress indicator, from its variant page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-progress-indicator-active-indicator-color: var(--mo-sys-color-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/progress-indicators/specs) of progress indicators in Material 3

## What's missing

None.

## Open questions

None.
