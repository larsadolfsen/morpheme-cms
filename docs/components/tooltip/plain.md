# Plain tooltip

A plain tooltip is a short label, like the name of an icon button.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-tooltip` `mo-is-plain` |
| Tokens | `--mo-comp-plain-tooltip-*` |

## Example

The HTML of a plain tooltip:

```html
<span id="tip-copy" class="mo-tooltip mo-is-plain" role="tooltip" popover="hint">Copy link</span>
```

## Tokens

To change the plain tooltip in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.plain-tooltip.json`.

```css
:root {
  --mo-comp-plain-tooltip-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-plain-tooltip-container-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-plain-tooltip-min-width: 40px;
  --mo-comp-plain-tooltip-min-height: 24px;
  --mo-comp-plain-tooltip-supporting-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-plain-tooltip-max-width: 320px;
  --mo-comp-plain-tooltip-supporting-text-type: var(--mo-sys-typescale-body-small);
  --mo-comp-plain-tooltip-max-height: 56px;
  --mo-comp-plain-tooltip-supporting-text-font: var(--mo-sys-typescale-body-small-font);
  --mo-comp-plain-tooltip-gap-trigger-tooltip: var(--mo-sys-measurement-space50);
  --mo-comp-plain-tooltip-supporting-text-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-plain-tooltip-padding-vertical: var(--mo-sys-measurement-space50);
  --mo-comp-plain-tooltip-supporting-text-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-plain-tooltip-padding-horizontal: var(--mo-sys-measurement-space100);
  --mo-comp-plain-tooltip-supporting-text-weight: var(--mo-sys-typescale-body-small-weight);
  --mo-comp-plain-tooltip-supporting-text-tracking: var(--mo-sys-typescale-body-small-tracking);
}
```

## Read more

- [Tooltip](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tooltips/specs) and [Guidelines](https://m3.material.io/components/tooltips/guidelines) of tooltips in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
