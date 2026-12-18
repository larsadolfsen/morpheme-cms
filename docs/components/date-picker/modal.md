# Modal date picker

A modal date picker shows a calendar in a dialog, on a phone

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-date-picker` `mo-date-picker--modal` |
| Tokens | `--mo-comp-date-picker-modal-*` |

## Example

The HTML of a modal date picker:

```html
<dialog class="mo-date-picker mo-date-picker--modal" aria-label="Publish on">
  <p class="mo-date-picker__headline">Thu, Dec 24</p>
  <div role="grid" aria-label="December 2026">…</div>
  <div class="mo-date-picker__actions">
    <button type="button" class="mo-button mo-button--text">Cancel</button>
    <button type="button" class="mo-button mo-button--text">OK</button>
  </div>
</dialog>
```

## Tokens

To change the modal date picker in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.date-picker.modal`.

```css
:root {
  --mo-comp-date-picker-modal-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-date-picker-modal-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-date-picker-modal-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-date-picker-modal-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-date-picker-modal-range-selection-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-date-picker-modal-range-selection-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-date-picker-modal-date-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-modal-date-today-container-outline-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-date-today-container-outline-width: 1px;
  --mo-comp-date-picker-modal-date-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-range-selection-active-indicator-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-date-picker-modal-range-selection-active-indicator-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-modal-year-selection-year-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-container-width: 360px;
  --mo-comp-date-picker-modal-container-height: 524px;
  --mo-comp-date-picker-modal-header-container-width: 360px;
  --mo-comp-date-picker-modal-header-container-height: 120px;
  --mo-comp-date-picker-modal-range-selection-header-container-height: 128px;
  --mo-comp-date-picker-modal-date-container-width: 40px;
  --mo-comp-date-picker-modal-date-container-height: 40px;
  --mo-comp-date-picker-modal-year-selection-year-container-width: 72px;
  --mo-comp-date-picker-modal-year-selection-year-container-height: 36px;
  --mo-comp-date-picker-modal-range-selection-active-indicator-container-height: 40px;
  --mo-comp-date-picker-modal-weekdays-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-modal-weekdays-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-date-picker-modal-weekdays-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-date-picker-modal-weekdays-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-date-picker-modal-weekdays-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-date-picker-modal-weekdays-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-date-picker-modal-date-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-date-picker-modal-date-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-date-picker-modal-date-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-date-picker-modal-date-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-date-picker-modal-date-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-date-picker-modal-date-unselected-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-modal-date-today-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-date-selected-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-range-selection-date-in-range-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-date-picker-modal-year-selection-year-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-date-picker-modal-year-selection-year-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-date-picker-modal-year-selection-year-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-date-picker-modal-year-selection-year-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-date-picker-modal-year-selection-year-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-date-picker-modal-year-selection-year-selected-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-year-selection-year-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-range-selection-month-subhead-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-range-selection-month-subhead-font: var(--mo-sys-typescale-title-small-font);
  --mo-comp-date-picker-modal-range-selection-month-subhead-line-height: var(--mo-sys-typescale-title-small-line-height);
  --mo-comp-date-picker-modal-range-selection-month-subhead-size: var(--mo-sys-typescale-title-small-size);
  --mo-comp-date-picker-modal-range-selection-month-subhead-weight: var(--mo-sys-typescale-title-small-weight);
  --mo-comp-date-picker-modal-range-selection-month-subhead-tracking: var(--mo-sys-typescale-title-small-tracking);
  --mo-comp-date-picker-modal-header-headline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-header-headline-font: var(--mo-sys-typescale-headline-large-font);
  --mo-comp-date-picker-modal-header-headline-line-height: var(--mo-sys-typescale-headline-large-line-height);
  --mo-comp-date-picker-modal-header-headline-size: var(--mo-sys-typescale-headline-large-size);
  --mo-comp-date-picker-modal-header-headline-weight: var(--mo-sys-typescale-headline-large-weight);
  --mo-comp-date-picker-modal-header-headline-tracking: var(--mo-sys-typescale-headline-large-tracking);
  --mo-comp-date-picker-modal-range-selection-header-headline-font: var(--mo-sys-typescale-title-large-font);
  --mo-comp-date-picker-modal-range-selection-header-headline-line-height: var(--mo-sys-typescale-title-large-line-height);
  --mo-comp-date-picker-modal-range-selection-header-headline-size: var(--mo-sys-typescale-title-large-size);
  --mo-comp-date-picker-modal-range-selection-header-headline-weight: var(--mo-sys-typescale-title-large-weight);
  --mo-comp-date-picker-modal-range-selection-header-headline-tracking: var(--mo-sys-typescale-title-large-tracking);
  --mo-comp-date-picker-modal-date-state-layer-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-modal-year-selection-year-state-layer-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-modal-date-state-layer-width: 40px;
  --mo-comp-date-picker-modal-date-state-layer-height: 40px;
  --mo-comp-date-picker-modal-year-selection-year-state-layer-width: 72px;
  --mo-comp-date-picker-modal-year-selection-year-state-layer-height: 36px;
  --mo-comp-date-picker-modal-header-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-header-supporting-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-date-picker-modal-header-supporting-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-date-picker-modal-header-supporting-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-date-picker-modal-header-supporting-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-date-picker-modal-header-supporting-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-date-picker-modal-date-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-date-selected-hover-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-date-today-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-date-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-modal-range-selection-date-in-range-hover-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-date-picker-modal-range-selection-date-in-range-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-modal-range-selection-date-in-range-hover-state-layer-opcaity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-modal-year-selection-year-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-year-selection-year-selected-hover-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-year-selection-year-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-modal-range-selection-date-in-range-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-modal-date-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-date-selected-focus-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-date-today-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-date-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-modal-range-selection-date-in-range-focus-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-date-picker-modal-range-selection-date-in-range-focus-state-layer-opcaity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-modal-year-selection-year-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-year-selection-year-selected-focus-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-year-selection-year-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-modal-range-selection-date-in-range-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-date-picker-modal-date-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-date-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-date-today-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-modal-date-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-date-picker-modal-range-selection-date-in-range-pressed-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-date-picker-modal-range-selection-date-in-range-pressed-state-layer-opcaity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-date-picker-modal-year-selection-year-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-modal-year-selection-year-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-modal-year-selection-year-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
}
```

## Read more

- [Date picker](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/date-pickers/specs) and [Guidelines](https://m3.material.io/components/date-pickers/guidelines) of date pickers in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
