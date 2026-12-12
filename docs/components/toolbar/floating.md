# Floating toolbar

A floating toolbar floats over the content as a rounded bar.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-toolbar` `mo-is-floating` |
| Tokens | `--mo-comp-toolbar-floating-*`, `--mo-comp-toolbar-standard-*` |

## Example

The HTML of a floating toolbar:

```html
<div class="mo-toolbar mo-is-floating" role="toolbar" aria-label="Image">
  <button type="button" class="mo-icon-button mo-is-standard" aria-label="Crop"><span class="mo-icon" aria-hidden="true">crop</span></button>
  <button type="button" class="mo-icon-button mo-is-standard" aria-label="Alt text"><span class="mo-icon" aria-hidden="true">description</span></button>
</div>
```

## Tokens

To change the floating toolbar in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.toolbar.floating.json` and `docs/m3-tokens/md.comp.toolbar.standard.json`.

```css
:root {
  --mo-comp-toolbar-floating-standard-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-floating-vibrant-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-toolbar-floating-vibrant-button-unselected-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-toolbar-floating-vibrant-button-unselected-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-toolbar-floating-vibrant-button-selected-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-toolbar-floating-vibrant-button-selected-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-toolbar-floating-vibrant-button-selected-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-floating-container-height: 64px;
  --mo-comp-toolbar-floating-horizontal-container-height: 64px;
  --mo-comp-toolbar-floating-vertical-container-width: 64px;
  --mo-comp-toolbar-floating-container-leading-space: var(--mo-sys-measurement-space100);
  --mo-comp-toolbar-floating-container-trailing-space: var(--mo-sys-measurement-space100);
  --mo-comp-toolbar-floating-container-external-padding: 16px;
  --mo-comp-toolbar-floating-horizontal-container-external-space: var(--mo-sys-measurement-space200);
  --mo-comp-toolbar-floating-vertical-container-external-space: var(--mo-sys-measurement-space300);
  --mo-comp-toolbar-floating-container-between-space: var(--mo-sys-measurement-space50);
  --mo-comp-toolbar-floating-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-toolbar-floating-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-toolbar-standard-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-standard-button-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-standard-selected-button-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-toolbar-standard-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-toolbar-standard-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-toolbar-standard-disabled-icon-opacity: 0.38;
  --mo-comp-toolbar-standard-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-toolbar-standard-disabled-label-text-opacity: 0.38;
  --mo-comp-toolbar-standard-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-toolbar-standard-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-hovered-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-hovered-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-hovered-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-toolbar-standard-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-focused-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-focused-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-focused-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-toolbar-standard-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
}
```

## Read more

- [Toolbar](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/toolbars/specs) and [Guidelines](https://m3.material.io/components/toolbars/guidelines) of toolbars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
