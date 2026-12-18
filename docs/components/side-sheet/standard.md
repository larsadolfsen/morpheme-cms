# Standard side sheet

A standard side sheet, with `componentType: StandardSideSheet`, sits beside the content, so you can still use the content

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `StandardSideSheet` |
| Class | `mo-sheet` `mo-sheet--side` `mo-sheet--standard` |
| Tokens | `--mo-comp-sheet-side-*` |

## Example

The HTML of a standard side sheet:

```html
<aside class="mo-sheet mo-sheet--side mo-sheet--standard" aria-labelledby="side-heading">
  <h2 id="side-heading">Opening hours</h2>
  <ul class="mo-list">…</ul>
</aside>
```

## Tokens

To restyle the standard side sheet, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token set `md.comp.sheet.side`.

```css
:root {
  --mo-comp-sheet-side-docked-container-color: var(--mo-sys-color-surface);
  --mo-comp-sheet-side-docked-modal-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-sheet-side-docked-standard-container-color: var(--mo-sys-color-surface);
  --mo-comp-sheet-side-docked-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-sheet-side-docked-modal-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-sheet-side-docked-standard-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-sheet-side-docked-container-height: 100%;
  --mo-comp-sheet-side-detached-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-sheet-side-docked-container-width: 256px;
  --mo-comp-sheet-side-docked-modal-container-shape: var(--mo-sys-shape-corner-large-start);
  --mo-comp-sheet-side-docked-headline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-sheet-side-docked-headline-font: var(--mo-sys-typescale-title-large-font);
  --mo-comp-sheet-side-docked-headline-line-height: var(--mo-sys-typescale-title-large-line-height);
  --mo-comp-sheet-side-docked-headline-size: var(--mo-sys-typescale-title-large-size);
  --mo-comp-sheet-side-docked-headline-tracking: var(--mo-sys-typescale-title-large-tracking);
  --mo-comp-sheet-side-docked-headline-weight: var(--mo-sys-typescale-title-large-weight);
  --mo-comp-sheet-side-docked-divider-color: var(--mo-sys-color-outline);
  --mo-comp-sheet-side-docked-action-hover-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-sheet-side-docked-action-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-sheet-side-docked-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-sheet-side-docked-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-sheet-side-docked-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-sheet-side-docked-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-sheet-side-docked-action-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-sheet-side-docked-action-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-sheet-side-docked-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-sheet-side-docked-action-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-sheet-side-docked-action-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-sheet-side-docked-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
}
```

## Read more

- [Side sheet](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/side-sheets/specs) and [Guidelines](https://m3.material.io/components/side-sheets/guidelines) of side sheets in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
