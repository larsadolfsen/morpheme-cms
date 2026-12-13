# Tooltip

The markup, classes, and tokens of a tooltip

## Example

The HTML of a plain tooltip on an icon button:

```html
<button type="button" class="mo-icon-button mo-is-standard" aria-label="Copy link" aria-describedby="tip-copy">
  <span class="mo-icon" aria-hidden="true">link</span>
</button>
<span id="tip-copy" class="mo-tooltip mo-is-plain" role="tooltip" popover="hint">Copy link</span>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-tooltip` |
| Variant classes | Plain tooltip: `mo-is-plain`<br>Rich tooltip: `mo-is-rich` |
| Tokens | `--mo-comp-plain-tooltip-*`, `--mo-comp-rich-tooltip-*` |

## Markup

A tooltip has the `tooltip` role, and the element it describes points to it with `aria-describedby`:

```html
<button type="button" aria-describedby="tip-copy">…</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tooltips/specs) of tooltips in Material 3

## What's missing

None.

## Open questions

None.
