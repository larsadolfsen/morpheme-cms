# Rich tooltip

A rich tooltip tells more, with an optional subhead, links, and text buttons

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-tooltip mo-tooltip--rich` |
| Tokens | `--mo-comp-rich-tooltip-*` |

## Example

The HTML of a rich tooltip:

```html
<span class="mo-tooltip__anchor" data-tooltip>
  <a href="/editor/updates/" aria-describedby="tip-updates">Updates</a>
  <div id="tip-updates" class="mo-tooltip mo-tooltip--rich" popover="manual">
    <p class="mo-tooltip__subhead">Updates</p>
    <p class="mo-tooltip__supporting-text">A new version is ready.</p>
    <div class="mo-tooltip__actions">
      <button type="button" class="mo-button mo-button--text">Update now</button>
    </div>
  </div>
</span>
```

## Tokens

To restyle the rich tooltip, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token set `md.comp.rich-tooltip`.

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

- [Tooltip](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tooltips/specs) and [Guidelines](https://m3.material.io/components/tooltips/guidelines) of tooltips in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
