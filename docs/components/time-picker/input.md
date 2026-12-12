# Input time picker

An input time picker lets people type the hour and minute.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-time-picker` `mo-is-input` |
| Tokens | `--mo-comp-time-input-*` |

## Example

The HTML of a input time picker:

```html
<div class="mo-time-picker mo-is-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

## Tokens

To change the input time picker in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.time-input.json`.

```css
:root {
  --mo-comp-time-input-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-time-input-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-time-input-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-time-input-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-time-input-time-input-field-container-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-time-input-time-input-field-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-time-input-period-selector-selected-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-time-input-period-selector-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-time-input-period-selector-outline-color: var(--mo-sys-color-outline);
  --mo-comp-time-input-period-selector-outline-width: 1px;
  --mo-comp-time-input-time-input-field-container-width: 96px;
  --mo-comp-time-input-time-input-field-container-height: 72px;
  --mo-comp-time-input-period-selector-container-width: 52px;
  --mo-comp-time-input-period-selector-container-height: 72px;
  --mo-comp-time-input-time-input-field-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-input-time-input-field-label-text-font: var(--mo-sys-typescale-display-medium-font);
  --mo-comp-time-input-time-input-field-label-text-line-height: var(--mo-sys-typescale-display-medium-line-height);
  --mo-comp-time-input-time-input-field-label-text-size: var(--mo-sys-typescale-display-medium-size);
  --mo-comp-time-input-time-input-field-label-text-weight: var(--mo-sys-typescale-display-medium-weight);
  --mo-comp-time-input-time-input-field-label-text-tracking: var(--mo-sys-typescale-display-medium-tracking);
  --mo-comp-time-input-period-selector-selected-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-period-selector-label-text-font: var(--mo-sys-typescale-title-medium-font);
  --mo-comp-time-input-period-selector-label-text-line-height: var(--mo-sys-typescale-title-medium-line-height);
  --mo-comp-time-input-period-selector-label-text-size: var(--mo-sys-typescale-title-medium-size);
  --mo-comp-time-input-period-selector-label-text-weight: var(--mo-sys-typescale-title-medium-weight);
  --mo-comp-time-input-period-selector-label-text-tracking: var(--mo-sys-typescale-title-medium-tracking);
  --mo-comp-time-input-headline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-headline-font: var(--mo-sys-typescale-label-medium-font);
  --mo-comp-time-input-headline-line-height: var(--mo-sys-typescale-label-medium-line-height);
  --mo-comp-time-input-headline-size: var(--mo-sys-typescale-label-medium-size);
  --mo-comp-time-input-headline-weight: var(--mo-sys-typescale-label-medium-weight);
  --mo-comp-time-input-headline-tracking: var(--mo-sys-typescale-label-medium-tracking);
  --mo-comp-time-input-time-input-field-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-time-input-field-supporting-text-font: var(--mo-sys-typescale-body-small-font);
  --mo-comp-time-input-time-input-field-supporting-text-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-time-input-time-input-field-supporting-text-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-time-input-time-input-field-supporting-text-weight: var(--mo-sys-typescale-body-small-weight);
  --mo-comp-time-input-time-input-field-supporting-text-tracking: var(--mo-sys-typescale-body-small-tracking);
  --mo-comp-time-input-time-input-field-separator-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-input-time-input-field-separator-font: var(--mo-sys-typescale-display-large-font);
  --mo-comp-time-input-time-input-field-separator-line-height: var(--mo-sys-typescale-display-large-line-height);
  --mo-comp-time-input-time-input-field-separator-size: var(--mo-sys-typescale-display-large-size);
  --mo-comp-time-input-time-input-field-separator-weight: var(--mo-sys-typescale-display-large-weight);
  --mo-comp-time-input-time-input-field-separator-tracking: var(--mo-sys-typescale-display-large-tracking);
  --mo-comp-time-input-time-input-field-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-input-period-selector-selected-hover-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-time-input-field-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-time-input-time-input-field-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-time-input-period-selector-selected-hover-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-period-selector-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-time-input-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-time-input-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-time-input-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-time-input-time-input-field-focus-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-time-input-time-input-field-focus-outline-color: var(--mo-sys-color-primary);
  --mo-comp-time-input-time-input-field-focus-outline-width: 2px;
  --mo-comp-time-input-time-input-field-focus-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-time-input-period-selector-selected-focus-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-period-selector-selected-focus-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-period-selector-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-time-input-period-selector-selected-pressed-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-period-selector-selected-pressed-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-time-input-period-selector-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-time-input-period-selector-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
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
