# Dial time picker

A dial time picker chooses the hour and minute on a clock face, in a dialog.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-time-picker` `mo-is-dial` |
| Tokens | `--mo-comp-time-picker-*` |

## Example

The HTML of a dial time picker:

```html
<dialog class="mo-time-picker mo-is-dial" aria-label="Publish at">
  <div role="slider" aria-label="Hour" aria-valuenow="9" aria-valuemin="0" aria-valuemax="23" aria-valuetext="9 o'clock" tabindex="0"></div>
</dialog>
```

## Tokens

To change the dial time picker in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.time-picker.json`.

```css
:root {
  --mo-comp-time-picker-clock-dial-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-time-picker-clock-dial-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-time-picker-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-time-picker-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-time-picker-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-time-picker-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-time-picker-time-selector-selected-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-time-picker-time-selector-unselected-container-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-time-picker-time-selector-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-time-picker-period-selector-selected-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-time-picker-period-selector-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-time-picker-period-selector-outline-color: var(--mo-sys-color-outline);
  --mo-comp-time-picker-period-selector-outline-width: 1px;
  --mo-comp-time-picker-clock-dial-color-ignore: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-clock-dial-shape-ignore: var(--mo-sys-shape-corner-full);
  --mo-comp-time-picker-clock-dial-selector-handle-container-color: var(--mo-sys-color-primary);
  --mo-comp-time-picker-clock-dial-selector-handle-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-time-picker-clock-dial-selector-center-container-color: var(--mo-sys-color-primary);
  --mo-comp-time-picker-clock-dial-selector-center-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-time-picker-clock-dial-selector-track-container-color: var(--mo-sys-color-primary);
  --mo-comp-time-picker-time-selector-container-width: 96px;
  --mo-comp-time-picker-time-selector-24h-vertical-container-width: 114px;
  --mo-comp-time-picker-time-selector-container-height: 80px;
  --mo-comp-time-picker-period-selector-vertical-container-width: 52px;
  --mo-comp-time-picker-period-selector-vertical-container-height: 80px;
  --mo-comp-time-picker-period-selector-horizontal-container-width: 216px;
  --mo-comp-time-picker-period-selector-horizontal-container-height: 38px;
  --mo-comp-time-picker-clock-dial-container-size: 256px;
  --mo-comp-time-picker-clock-dial-selector-handle-container-size: 48px;
  --mo-comp-time-picker-clock-dial-selector-center-container-size: 8px;
  --mo-comp-time-picker-clock-dial-selector-track-container-width: 2px;
  --mo-comp-time-picker-time-selector-selected-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-time-selector-label-text-font: var(--mo-sys-typescale-display-large-font);
  --mo-comp-time-picker-time-selector-label-text-line-height: var(--mo-sys-typescale-display-large-line-height);
  --mo-comp-time-picker-time-selector-label-text-size: var(--mo-sys-typescale-display-large-size);
  --mo-comp-time-picker-time-selector-label-text-weight: var(--mo-sys-typescale-display-large-weight);
  --mo-comp-time-picker-time-selector-label-text-tracking: var(--mo-sys-typescale-display-large-tracking);
  --mo-comp-time-picker-period-selector-selected-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-period-selector-label-text-font: var(--mo-sys-typescale-title-medium-font);
  --mo-comp-time-picker-period-selector-label-text-line-height: var(--mo-sys-typescale-title-medium-line-height);
  --mo-comp-time-picker-period-selector-label-text-size: var(--mo-sys-typescale-title-medium-size);
  --mo-comp-time-picker-period-selector-label-text-weight: var(--mo-sys-typescale-title-medium-weight);
  --mo-comp-time-picker-period-selector-label-text-tracking: var(--mo-sys-typescale-title-medium-tracking);
  --mo-comp-time-picker-clock-dial-selected-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-time-picker-clock-dial-unselected-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-clock-dial-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-time-picker-clock-dial-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-time-picker-clock-dial-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-time-picker-clock-dial-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-time-picker-clock-dial-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-time-picker-headline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-headline-font: var(--mo-sys-typescale-label-medium-font);
  --mo-comp-time-picker-headline-line-height: var(--mo-sys-typescale-label-medium-line-height);
  --mo-comp-time-picker-headline-size: var(--mo-sys-typescale-label-medium-size);
  --mo-comp-time-picker-headline-weight: var(--mo-sys-typescale-label-medium-weight);
  --mo-comp-time-picker-headline-tracking: var(--mo-sys-typescale-label-medium-tracking);
  --mo-comp-time-picker-time-selector-separator-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-time-selector-separator-font: var(--mo-sys-typescale-display-large-font);
  --mo-comp-time-picker-time-selector-separator-line-height: var(--mo-sys-typescale-display-large-line-height);
  --mo-comp-time-picker-time-selector-separator-size: var(--mo-sys-typescale-display-large-size);
  --mo-comp-time-picker-time-selector-separator-weight: var(--mo-sys-typescale-display-large-weight);
  --mo-comp-time-picker-time-selector-separator-tracking: var(--mo-sys-typescale-display-large-tracking);
  --mo-comp-time-picker-time-selector-selected-hover-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-period-selector-selected-hover-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-time-selector-selected-hover-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-time-selector-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-time-picker-period-selector-selected-hover-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-period-selector-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-time-picker-time-selector-selected-focus-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-focus-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-period-selector-selected-focus-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-time-selector-selected-focus-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-time-selector-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-time-picker-period-selector-selected-focus-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-period-selector-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-time-picker-time-selector-selected-pressed-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-period-selector-selected-pressed-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-time-selector-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-picker-time-selector-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-picker-time-selector-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-time-picker-period-selector-selected-pressed-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-picker-period-selector-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-picker-period-selector-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
}
```

## Read more

- [Time picker](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/time-pickers/specs) and [Guidelines](https://m3.material.io/components/time-pickers/guidelines) of time pickers in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
