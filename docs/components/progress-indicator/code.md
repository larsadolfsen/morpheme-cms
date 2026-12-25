# Progress indicator

The markup, classes, and tokens of a progress indicator, and how to use and extend them in an app or a theme

## Example

The HTML of a linear progress indicator while a site builds:

```html
<progress class="mo-progress-indicator mo-progress-indicator--linear" aria-label="Publishing" max="100" value="40"></progress>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-progress-indicator` |
| Variant classes | Linear progress indicator: `mo-progress-indicator--linear`<br>Circular progress indicator: `mo-progress-indicator--circular` |
| Tokens | `--mo-comp-progress-indicator-*`, `--mo-comp-progress-indicator-linear-*`, `--mo-comp-progress-indicator-circular-*` |

## Markup

A progress indicator is a native `progress` element, which has the `progressbar` role. It has a name that says what's in progress and its value in `value`, up to `max`:

```html
<progress class="mo-progress-indicator mo-progress-indicator--linear" aria-label="Publishing"></progress>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a progress indicator in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `progress` with `mo-progress-indicator`, and `mo-progress-indicator--linear` or `mo-progress-indicator--circular`
2. Name what is in progress in `aria-label`
3. Set `max` and `value` for a known value, and leave `value` out for an indeterminate one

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
