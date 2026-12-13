# Assist chip

An assist chip starts a smart or automated action, like adding an event to a calendar.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-chip` `mo-is-assist` |
| Tokens | `--mo-comp-assist-chip-*` |

## Example

The HTML of a assist chip:

```html
<button type="button" class="mo-chip mo-is-assist">
  <span class="mo-icon" aria-hidden="true">event</span>Add to calendar
</button>
```

## Tokens

To change the assist chip in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.assist-chip.json`.

```css
:root {
  --mo-comp-assist-chip-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-assist-chip-container-height: 32px;
  --mo-comp-assist-chip-flat-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-assist-chip-flat-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-assist-chip-flat-outline-width: 1px;
  --mo-comp-assist-chip-elevated-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-assist-chip-elevated-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-assist-chip-elevated-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-assist-chip-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-assist-chip-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-assist-chip-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-assist-chip-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-assist-chip-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-assist-chip-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-assist-chip-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-with-icon-icon-size: 18px;
  --mo-comp-assist-chip-with-icon-icon-color: var(--mo-sys-color-primary);
  --mo-comp-assist-chip-flat-disabled-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-flat-disabled-outline-opacity: 0.12;
  --mo-comp-assist-chip-elevated-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-assist-chip-elevated-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-elevated-disabled-container-opacity: 0.12;
  --mo-comp-assist-chip-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-disabled-label-text-opacity: 0.38;
  --mo-comp-assist-chip-with-icon-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-with-icon-disabled-icon-opacity: 0.38;
  --mo-comp-assist-chip-elevated-hover-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-assist-chip-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-assist-chip-with-icon-hover-icon-color: var(--mo-sys-color-primary);
  --mo-comp-assist-chip-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-assist-chip-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-assist-chip-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-assist-chip-flat-focus-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-elevated-focus-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-assist-chip-focus-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-assist-chip-with-icon-focus-icon-color: var(--mo-sys-color-primary);
  --mo-comp-assist-chip-elevated-pressed-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-assist-chip-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-assist-chip-with-icon-pressed-icon-color: var(--mo-sys-color-primary);
  --mo-comp-assist-chip-dragged-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-assist-chip-dragged-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-dragged-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-assist-chip-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-assist-chip-with-icon-dragged-icon-color: var(--mo-sys-color-primary);
}
```

## Read more

- [Chip](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/chips/specs) and [Guidelines](https://m3.material.io/components/chips/guidelines) of chips in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
