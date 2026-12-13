# Modal date input

A modal date input lets people type a date in a dialog instead of picking it from a calendar.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-date-picker` `mo-is-modal` `mo-is-input` |
| Tokens | `--mo-comp-date-input-modal-*` |

## Example

The HTML of a modal date input:

```html
<dialog class="mo-date-picker mo-is-modal mo-is-input" aria-label="Publish on">
  <label class="mo-text-field mo-is-outlined">
    <span class="mo-text-field__label">Date</span>
    <input class="mo-text-field__input" inputmode="numeric" value="12/24/2026">
  </label>
</dialog>
```

## Tokens

To change the modal date input in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.date-input.modal.json`.

```css
:root {
  --mo-comp-date-input-modal-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-date-input-modal-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-date-input-modal-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-date-input-modal-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-date-input-modal-container-width: 328px;
  --mo-comp-date-input-modal-container-height: 512px;
  --mo-comp-date-input-modal-header-container-width: 328px;
  --mo-comp-date-input-modal-header-container-height: 120px;
  --mo-comp-date-input-modal-header-headline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-input-modal-header-headline-font: var(--mo-sys-typescale-headline-large-font);
  --mo-comp-date-input-modal-header-headline-line-height: var(--mo-sys-typescale-headline-large-line-height);
  --mo-comp-date-input-modal-header-headline-size: var(--mo-sys-typescale-headline-large-size);
  --mo-comp-date-input-modal-header-headline-weight: var(--mo-sys-typescale-headline-large-weight);
  --mo-comp-date-input-modal-header-headline-tracking: var(--mo-sys-typescale-headline-large-tracking);
  --mo-comp-date-input-modal-header-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-date-input-modal-header-supporting-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-date-input-modal-header-supporting-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-date-input-modal-header-supporting-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-date-input-modal-header-supporting-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-date-input-modal-header-supporting-text-tracking: var(--mo-sys-typescale-label-large-tracking);
}
```

## Read more

- [Date picker](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/date-pickers/specs) and [Guidelines](https://m3.material.io/components/date-pickers/guidelines) of date pickers in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
