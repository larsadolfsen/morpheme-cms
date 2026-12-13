# Docked date picker

A docked date picker opens a calendar under its text field, on a screen wide enough for both

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-date-picker` `mo-is-docked` |
| Tokens | `--mo-comp-date-picker-docked-*` |

## Example

The HTML of a docked date picker:

```html
<div class="mo-date-picker mo-is-docked">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Publish on</span>
    <input class="mo-outlined-text-field__input" inputmode="numeric" value="12/24/2026">
  </label>
  <div class="mo-date-picker__menu" role="grid" aria-label="December 2026">…</div>
</div>
```

## Tokens

To change the docked date picker in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.date-picker.docked.json`.

```css
:root {
  --mo-comp-date-picker-docked-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-date-picker-docked-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-date-picker-docked-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-date-picker-docked-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-date-picker-docked-date-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-docked-date-today-container-outline-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-docked-date-today-container-outline-width: 1px;
  --mo-comp-date-picker-docked-date-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-docked-menu-button-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-docked-menu-list-item-selected-container-color: var(--mo-sys-color-surface-variant);
  --mo-comp-date-picker-docked-container-width: 360px;
  --mo-comp-date-picker-docked-container-height: 456px;
  --mo-comp-date-picker-docked-date-container-width: 48px;
  --mo-comp-date-picker-docked-date-container-height: 48px;
  --mo-comp-date-picker-docked-menu-button-container-height: 40px;
  --mo-comp-date-picker-docked-menu-list-item-container-height: 48px;
  --mo-comp-date-picker-docked-weekdays-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-weekdays-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-date-picker-docked-weekdays-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-date-picker-docked-weekdays-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-date-picker-docked-weekdays-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-date-picker-docked-weekdays-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-date-picker-docked-date-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-date-picker-docked-date-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-date-picker-docked-date-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-date-picker-docked-date-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-date-picker-docked-date-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-date-picker-docked-date-unselected-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-date-unselected-outside-month-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-date-unselected-outside-month-label-text-opacity: 0.38;
  --mo-comp-date-picker-docked-date-today-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-docked-date-selected-label-text-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-docked-menu-button-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-date-picker-docked-menu-button-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-date-picker-docked-menu-button-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-date-picker-docked-menu-button-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-date-picker-docked-menu-button-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-date-picker-docked-menu-list-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-list-item-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-date-picker-docked-menu-list-item-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-date-picker-docked-menu-list-item-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-date-picker-docked-menu-list-item-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-date-picker-docked-menu-list-item-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-date-picker-docked-menu-button-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-icon-size: 18px;
  --mo-comp-date-picker-docked-menu-list-item-selected-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-list-item-selected-leading-icon-size: 24px;
  --mo-comp-date-picker-docked-date-state-layer-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-date-picker-docked-date-state-layer-width: 40px;
  --mo-comp-date-picker-docked-date-state-layer-height: 40px;
  --mo-comp-date-picker-docked-header-height: 64px;
  --mo-comp-date-picker-docked-menu-button-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-button-disabled-label-text-opacity: 0.38;
  --mo-comp-date-picker-docked-menu-button-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-button-disabled-icon-opacity: 0.38;
  --mo-comp-date-picker-docked-menu-button-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-list-item-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-date-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-date-selected-hover-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-docked-date-today-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-docked-date-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-button-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-list-item-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-list-item-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-button-hover-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-list-item-selected-hover-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-list-item-focus-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-date-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-date-selected-focus-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-docked-date-today-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-docked-date-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-button-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-list-item-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-list-item-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-button-focus-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-list-item-selected-focus-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-list-item-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-date-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-date-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-date-picker-docked-date-today-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-date-picker-docked-date-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-button-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-button-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-list-item-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-date-picker-docked-menu-list-item-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-date-picker-docked-menu-button-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-picker-docked-menu-list-item-selected-pressed-leading-icon-color: var(--mo-sys-color-on-surface-variant);
}
```

## Read more

- [Date picker](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/date-pickers/specs) and [Guidelines](https://m3.material.io/components/date-pickers/guidelines) of date pickers in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
