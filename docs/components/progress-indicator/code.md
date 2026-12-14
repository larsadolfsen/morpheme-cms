# Progress indicator

The markup, classes, and tokens of a progress indicator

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

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/progress-indicators/specs) of progress indicators in Material 3

## What's missing

None.

## Open questions

None.
