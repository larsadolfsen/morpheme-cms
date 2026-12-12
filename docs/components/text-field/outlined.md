# Outlined text field

An outlined text field is a field with an outline around it and no container.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-text-field` `mo-is-outlined` |
| Tokens | `--mo-comp-outlined-text-field-*` |

## Example

The HTML of a outlined text field:

```html
<label class="mo-text-field mo-is-outlined">
  <span class="mo-text-field__label">Title</span>
  <input class="mo-text-field__input" name="name">
</label>
```

## Tokens

To change the outlined text field in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.outlined-text-field.json`.

```css
:root {
  --mo-comp-outlined-text-field-container-height: 56px;
  --mo-comp-outlined-text-field-container-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-outlined-text-field-outline-width: 1px;
  --mo-comp-outlined-text-field-outline-color: var(--mo-sys-color-outline);
  --mo-comp-outlined-text-field-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-label-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-outlined-text-field-label-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-outlined-text-field-label-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-outlined-text-field-label-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-outlined-text-field-label-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-outlined-text-field-label-text-populated-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-outlined-text-field-label-text-populated-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-outlined-text-field-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-leading-icon-size: 24px;
  --mo-comp-outlined-text-field-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-trailing-icon-size: 24px;
  --mo-comp-outlined-text-field-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-supporting-text-font: var(--mo-sys-typescale-body-small-font);
  --mo-comp-outlined-text-field-supporting-text-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-outlined-text-field-supporting-text-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-outlined-text-field-supporting-text-weight: var(--mo-sys-typescale-body-small-weight);
  --mo-comp-outlined-text-field-supporting-text-tracking: var(--mo-sys-typescale-body-small-tracking);
  --mo-comp-outlined-text-field-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-input-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-outlined-text-field-input-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-outlined-text-field-input-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-outlined-text-field-input-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-outlined-text-field-input-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-outlined-text-field-input-text-suffix-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-input-text-prefix-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-input-text-placeholder-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-caret-color: var(--mo-sys-color-primary);
  --mo-comp-outlined-text-field-error-focus-caret-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-disabled-label-text-opacity: 0.38;
  --mo-comp-outlined-text-field-disabled-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-disabled-leading-icon-opacity: 0.38;
  --mo-comp-outlined-text-field-disabled-trailing-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-disabled-trailing-icon-opacity: 0.38;
  --mo-comp-outlined-text-field-disabled-outline-width: 1px;
  --mo-comp-outlined-text-field-disabled-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-disabled-outline-opacity: 0.12;
  --mo-comp-outlined-text-field-disabled-supporting-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-disabled-supporting-text-opacity: 0.38;
  --mo-comp-outlined-text-field-disabled-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-disabled-input-text-opacity: 0.38;
  --mo-comp-outlined-text-field-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-hover-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-hover-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-hover-outline-width: 1px;
  --mo-comp-outlined-text-field-hover-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-hover-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-hover-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-outlined-text-field-focus-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-focus-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-focus-outline-width: 3px;
  --mo-comp-outlined-text-field-focus-outline-color: var(--mo-sys-color-primary);
  --mo-comp-outlined-text-field-focus-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-focus-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-focus-indicator-outline-color: var(--mo-sys-color-secondary);
  --mo-comp-outlined-text-field-error-focus-indicator-outline-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-focus-indicator-outline-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-outlined-text-field-error-outline-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-focus-outline-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-focus-label-text-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-focus-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-error-focus-supporting-text-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-focus-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-error-focus-trailing-icon-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-label-text-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-hover-outline-color: var(--mo-sys-color-on-error-container);
  --mo-comp-outlined-text-field-error-hover-label-text-color: var(--mo-sys-color-on-error-container);
  --mo-comp-outlined-text-field-error-hover-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-error-hover-supporting-text-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-hover-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-error-hover-trailing-icon-color: var(--mo-sys-color-on-error-container);
  --mo-comp-outlined-text-field-error-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-text-field-error-supporting-text-color: var(--mo-sys-color-error);
  --mo-comp-outlined-text-field-error-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-outlined-text-field-error-trailing-icon-color: var(--mo-sys-color-error);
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
