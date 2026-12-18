# Tooltip

The markup, classes, and tokens of a tooltip, and how to use and extend them in an app or a theme

## Example

The HTML of a plain tooltip on an icon button:

```html
<button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Copy link" aria-describedby="tip-copy">
  <svg aria-hidden="true">…</svg>
</button>
<span id="tip-copy" class="mo-tooltip mo-tooltip--plain" role="tooltip" popover="hint">Copy link</span>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Plain tooltip: `mo-tooltip mo-tooltip--plain`<br>Rich tooltip: `mo-tooltip mo-tooltip--rich` |
| Variant classes | None |
| Tokens | `--mo-comp-plain-tooltip-*`, `--mo-comp-rich-tooltip-*` |

## Markup

A tooltip has the `tooltip` role, and the element it describes points to it with `aria-describedby`:

```html
<button type="button" aria-describedby="tip-copy">…</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a tooltip in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Render the tooltip as an element with `mo-tooltip mo-tooltip--plain` or `mo-tooltip mo-tooltip--rich` and `role="tooltip"`
2. Point to it from the element it describes with `aria-describedby`
3. Show it on hover and on focus, and hide it with Escape

## Use a tooltip in a theme

A theme changes a tooltip by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the tooltip, from its variant page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-plain-tooltip-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-plain-tooltip-container-shape: var(--mo-sys-shape-corner-small);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tooltips/specs) of tooltips in Material 3

## What's missing

None.

## Open questions

None.
