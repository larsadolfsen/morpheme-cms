# Range slider

A range slider sets a start value and an end value, with a handle for each

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-slider` |
| Tokens | `--mo-comp-slider-*` |

## Example

The HTML of a range slider:

```html
<fieldset class="mo-slider mo-slider__range">
  <legend>Price</legend>
  <input type="range" min="0" max="100" value="20" aria-label="Minimum price">
  <input type="range" min="0" max="100" value="80" aria-label="Maximum price">
</fieldset>
```

## Tokens

To restyle the range slider, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from `docs/m3-tokens/md.comp.slider.json`.

```css
:root {
  --mo-comp-slider-stop-indicator-size: 4px;
  --mo-comp-slider-stop-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-stop-indicator-trailing-space: var(--mo-sys-measurement-space50);
  --mo-comp-slider-stop-indicator-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-slider-stop-indicator-color-selected: var(--mo-sys-color-on-primary);
  --mo-comp-slider-with-tick-marks-container-size: 2px;
  --mo-comp-slider-with-tick-marks-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-with-tick-marks-active-container-color: var(--mo-sys-color-on-primary);
  --mo-comp-slider-active-stop-indicator-container-color: var(--mo-sys-color-on-primary);
  --mo-comp-slider-with-tick-marks-active-container-opacity: 0.38;
  --mo-comp-slider-active-stop-indicator-container-opacity: 1;
  --mo-comp-slider-with-tick-marks-inactive-container-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-slider-inactive-stop-indicator-container-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-slider-with-tick-marks-inactive-container-opacity: 0.38;
  --mo-comp-slider-inactive-stop-indicator-container-opacity: 1;
  --mo-comp-slider-label-container-height: 28px;
  --mo-comp-slider-label-container-color: var(--mo-sys-color-primary);
  --mo-comp-slider-label-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-slider-active-container-opacity: 1;
  --mo-comp-slider-inactive-container-opacity: 1;
  --mo-comp-slider-label-label-text-font: var(--mo-sys-typescale-label-medium-font);
  --mo-comp-slider-label-label-text-size: var(--mo-sys-typescale-label-medium-size);
  --mo-comp-slider-label-label-text-line-height: var(--mo-sys-typescale-label-medium-line-height);
  --mo-comp-slider-label-label-text-weight: var(--mo-sys-typescale-label-medium-weight);
  --mo-comp-slider-label-label-text-tracking: var(--mo-sys-typescale-label-medium-tracking);
  --mo-comp-slider-label-label-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-slider-label-label-text-font-size: var(--mo-sys-typescale-label-medium-size);
  --mo-comp-slider-active-track-height: 16px;
  --mo-comp-slider-inactive-track-height: 16px;
  --mo-comp-slider-active-track-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-active-track-outer-corner-corner-size: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-active-track-inner-corner-corner-size: [object Object]px;
  --mo-comp-slider-inactive-track-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-track-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-slider-active-track-color: var(--mo-sys-color-primary);
  --mo-comp-slider-inactive-track-color: var(--mo-sys-color-secondary-container);
  --mo-comp-slider-handle-height: 44px;
  --mo-comp-slider-handle-width: 4px;
  --mo-comp-slider-handle-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-handle-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-slider-handle-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-slider-handle-color: var(--mo-sys-color-primary);
  --mo-comp-slider-active-handle-color: var(--mo-sys-color-primary);
  --mo-comp-slider-active-handle-height: 44px;
  --mo-comp-slider-active-handle-width: 4px;
  --mo-comp-slider-with-overlap-handle-outline-color: var(--mo-sys-color-on-primary);
  --mo-comp-slider-with-overlap-handle-outline-width: 1px;
  --mo-comp-slider-active-handle-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-slider-active-handle-leading-space: var(--mo-sys-measurement-space75);
  --mo-comp-slider-active-handle-trailing-space: var(--mo-sys-measurement-space75);
  --mo-comp-slider-active-handle-padding: var(--mo-sys-measurement-space75);
  --mo-comp-slider-state-layer-size: 40px;
  --mo-comp-slider-disabled-stop-indicator-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-disabled-stop-indicator-color-selected: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-slider-disabled-active-stop-indicator-container-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-slider-disabled-inactive-stop-indicator-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-with-tick-marks-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-disabled-stop-indicator-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-with-tick-marks-disabled-container-opacity: 0.38;
  --mo-comp-slider-disabled-stop-indicator-container-opacity: 0.38;
  --mo-comp-slider-disabled-active-track-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-disabled-active-track-opacity: 0.38;
  --mo-comp-slider-disabled-inactive-track-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-disabled-inactive-track-opacity: 0.12;
  --mo-comp-slider-disabled-handle-color: var(--mo-sys-color-on-surface);
  --mo-comp-slider-disabled-handle-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-slider-disabled-handle-opacity: 0.38;
  --mo-comp-slider-disabled-handle-width: 4px;
  --mo-comp-slider-hover-stop-color: var(--mo-sys-color-primary);
  --mo-comp-slider-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-slider-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-slider-hover-handle-color: var(--mo-sys-color-primary);
  --mo-comp-slider-hover-handle-width: 4px;
  --mo-comp-slider-focus-active-track-color: var(--mo-sys-color-primary);
  --mo-comp-slider-focus-stop-color: var(--mo-sys-color-primary);
  --mo-comp-slider-focus-inactive-track-color: var(--mo-sys-color-secondary-container);
  --mo-comp-slider-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-slider-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-slider-focus-handle-color: var(--mo-sys-color-primary);
  --mo-comp-slider-focus-handle-width: 2px;
  --mo-comp-slider-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-slider-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-slider-pressed-handle-color: var(--mo-sys-color-primary);
  --mo-comp-slider-pressed-handle-width: 2px;
  --mo-comp-slider-pressed-active-track-color: var(--mo-sys-color-primary);
  --mo-comp-slider-pressed-inactive-track-color: var(--mo-sys-color-secondary-container);
  --mo-comp-slider-pressed-stop-color: var(--mo-sys-color-primary);
  --mo-comp-slider-value-indicator-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-slider-value-indicator-label-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-slider-value-indicator-label-label-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-slider-value-indicator-label-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-slider-value-indicator-label-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-slider-value-indicator-label-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-slider-value-indicator-label-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-slider-value-indicator-active-bottom-space: var(--mo-sys-measurement-space150);
}
```

## Read more

- [Slider](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/sliders/specs) and [Guidelines](https://m3.material.io/components/sliders/guidelines) of sliders in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
