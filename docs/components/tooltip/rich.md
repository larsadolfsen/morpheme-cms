# Rich tooltip

A rich tooltip explains more, with an optional title, a link, and buttons.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-tooltip` `mo-is-rich` |
| Tokens | `--mo-comp-rich-tooltip-*` |

## Example

The HTML of a rich tooltip:

```html
<div id="tip-updates" class="mo-tooltip mo-is-rich" role="tooltip" popover>
  <p class="mo-tooltip__title">Updates</p>
  <p class="mo-tooltip__text">A new version of Morpheme is ready.</p>
  <a class="mo-button mo-is-text" href="/editor/updates/">See what's new</a>
</div>
```

## Tokens

To change the rich tooltip in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.rich-tooltip.json`.

```css
:root {
  --mo-comp-rich-tooltip-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-rich-tooltip-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-rich-tooltip-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-rich-tooltip-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-rich-tooltip-container-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-rich-tooltip-action-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-rich-tooltip-action-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-rich-tooltip-action-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-rich-tooltip-action-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-rich-tooltip-action-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-rich-tooltip-action-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-subhead-font: var(--mo-sys-typescale-title-small-font);
  --mo-comp-rich-tooltip-subhead-line-height: var(--mo-sys-typescale-title-small-line-height);
  --mo-comp-rich-tooltip-subhead-size: var(--mo-sys-typescale-title-small-size);
  --mo-comp-rich-tooltip-subhead-weight: var(--mo-sys-typescale-title-small-weight);
  --mo-comp-rich-tooltip-subhead-tracking: var(--mo-sys-typescale-title-small-tracking);
  --mo-comp-rich-tooltip-subhead-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-rich-tooltip-supporting-text-font: var(--mo-sys-typescale-body-medium-font);
  --mo-comp-rich-tooltip-supporting-text-line-height: var(--mo-sys-typescale-body-medium-line-height);
  --mo-comp-rich-tooltip-supporting-text-size: var(--mo-sys-typescale-body-medium-size);
  --mo-comp-rich-tooltip-supporting-text-weight: var(--mo-sys-typescale-body-medium-weight);
  --mo-comp-rich-tooltip-supporting-text-tracking: var(--mo-sys-typescale-body-medium-tracking);
  --mo-comp-rich-tooltip-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-rich-tooltip-action-hover-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-action-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-rich-tooltip-action-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-action-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-rich-tooltip-action-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-action-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-rich-tooltip-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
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
