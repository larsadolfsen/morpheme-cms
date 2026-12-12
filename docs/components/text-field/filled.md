# Filled text field

A filled text field is a field on a filled container with an indicator line under it.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-text-field` `mo-is-filled` |
| Tokens | `--mo-comp-filled-text-field-*` |

## Example

The HTML of a filled text field:

```html
<label class="mo-text-field mo-is-filled">
  <span class="mo-text-field__label">Title</span>
  <input class="mo-text-field__input" name="name">
</label>
```

## Tokens

To change the filled text field in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.filled-text-field.json`.

```css
:root {
  --mo-comp-filled-text-field-container-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-filled-text-field-container-height: 56px;
  --mo-comp-filled-text-field-container-shape: var(--mo-sys-shape-corner-extra-small-top);
  --mo-comp-filled-text-field-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-filled-text-field-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-filled-text-field-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-filled-text-field-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-filled-text-field-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-filled-text-field-label-text-populated-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-filled-text-field-label-text-populated-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-filled-text-field-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-leading-icon-size: 24px;
  --mo-comp-filled-text-field-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-trailing-icon-size: 24px;
  --mo-comp-filled-text-field-active-indicator-height: 1px;
  --mo-comp-filled-text-field-active-indicator-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-supporting-text-font: var(--mo-sys-typescale-body-small-font);
  --mo-comp-filled-text-field-supporting-text-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-filled-text-field-supporting-text-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-filled-text-field-supporting-text-weight: var(--mo-sys-typescale-body-small-weight);
  --mo-comp-filled-text-field-supporting-text-tracking: var(--mo-sys-typescale-body-small-tracking);
  --mo-comp-filled-text-field-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-input-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-filled-text-field-input-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-filled-text-field-input-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-filled-text-field-input-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-filled-text-field-input-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-filled-text-field-input-text-prefix-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-input-text-suffix-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-input-text-placeholder-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-caret-color: var(--mo-sys-color-primary);
  --mo-comp-filled-text-field-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-container-opacity: 0.04;
  --mo-comp-filled-text-field-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-label-text-opacity: 0.38;
  --mo-comp-filled-text-field-disabled-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-leading-icon-opacity: 0.38;
  --mo-comp-filled-text-field-disabled-trailing-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-trailing-icon-opacity: 0.38;
  --mo-comp-filled-text-field-disabled-supporting-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-supporting-text-opacity: 0.38;
  --mo-comp-filled-text-field-disabled-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-input-text-opacity: 0.38;
  --mo-comp-filled-text-field-disabled-active-indicator-height: 1px;
  --mo-comp-filled-text-field-disabled-active-indicator-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-disabled-active-indicator-opacity: 0.38;
  --mo-comp-filled-text-field-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-filled-text-field-hover-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-hover-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-hover-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-hover-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-hover-active-indicator-height: 1px;
  --mo-comp-filled-text-field-hover-active-indicator-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-filled-text-field-focus-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-focus-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-focus-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-focus-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-focus-active-indicator-height: 2px;
  --mo-comp-filled-text-field-focus-active-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-filled-text-field-focus-active-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-filled-text-field-error-active-indicator-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-focus-active-indicator-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-focus-label-text-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-focus-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-error-focus-supporting-text-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-focus-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-error-focus-trailing-icon-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-focus-caret-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-label-text-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-hover-active-indicator-color: var(--mo-sys-color-on-error-container);
  --mo-comp-filled-text-field-error-hover-label-text-color: var(--mo-sys-color-on-error-container);
  --mo-comp-filled-text-field-error-hover-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-error-hover-supporting-text-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-hover-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-error-hover-trailing-icon-color: var(--mo-sys-color-on-error-container);
  --mo-comp-filled-text-field-error-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-error-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-filled-text-field-error-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-text-field-error-supporting-text-color: var(--mo-sys-color-error);
  --mo-comp-filled-text-field-error-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filled-text-field-error-trailing-icon-color: var(--mo-sys-color-error);
}
```

## Read more

- [Text field](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/text-fields/specs) and [Guidelines](https://m3.material.io/components/text-fields/guidelines) of text fields in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
