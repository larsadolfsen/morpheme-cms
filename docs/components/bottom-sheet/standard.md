# Standard bottom sheet

A standard bottom sheet sits along the lower edge, and the page behind it still works

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-sheet` `mo-is-bottom` `mo-is-standard` |
| Tokens | `--mo-comp-sheet-bottom-*` |

## Example

The HTML of a standard bottom sheet:

```html
<div class="mo-sheet mo-is-bottom mo-is-standard mo-action-bar" role="region" aria-label="Book">
  <div class="mo-toolbar mo-is-docked" role="toolbar" aria-label="Book">
    <a class="mo-button mo-is-filled" href="/book/">Book a table</a>
    <a class="mo-button mo-is-outlined" href="tel:+4512345678">Call</a>
  </div>
</div>
```

- **Action bar:** this example is the action bar, a promotion that shows its buttons in a [docked toolbar](../toolbar/docked.md) on a phone

## Tokens

To change the standard bottom sheet in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.sheet.bottom.json`.

```css
:root {
  --mo-comp-sheet-bottom-docked-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-sheet-bottom-docked-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-sheet-bottom-docked-modal-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-sheet-bottom-docked-standard-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-sheet-bottom-docked-container-shape: var(--mo-sys-shape-corner-extra-large-top);
  --mo-comp-sheet-bottom-docked-minimized-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-sheet-bottom-docked-drag-handle-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-sheet-bottom-docked-drag-handle-opacity: 0.4;
  --mo-comp-sheet-bottom-docked-drag-handle-width: 32px;
  --mo-comp-sheet-bottom-docked-drag-handle-height: 4px;
  --mo-comp-sheet-bottom-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-sheet-bottom-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-sheet-bottom-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
}
```

## Read more

- [Bottom sheet](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/bottom-sheets/specs) and [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines) of bottom sheets in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
