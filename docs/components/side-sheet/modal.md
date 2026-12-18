# Modal side sheet

A modal side sheet, with `componentType: ModalSideSheet`, opens over the content with a scrim, and you close it to use the content again

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `ModalSideSheet` |
| Class | `mo-sheet` `mo-sheet--side` `mo-sheet--modal` |
| Tokens | `--mo-comp-sheet-side-*` |

## Example

The HTML of a modal side sheet:

```html
<dialog class="mo-sheet mo-sheet--side mo-sheet--modal" aria-labelledby="notifications-title">
  <h2 id="notifications-title">Notifications</h2>
  <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Close">
    <svg aria-hidden="true">…</svg>
  </button>
</dialog>
```

- The sheet is a modal `dialog`, opened with `showModal()` or from a button with `command="show-modal"` and `commandfor`, so the page behind it is inert.
- `closedby="any"` lets Escape and a tap on the scrim close it, and `overscroll-behavior: contain` on the sheet and its `::backdrop` keeps the page behind from scrolling.

## Tokens

To restyle the modal side sheet, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token set `md.comp.sheet.side`.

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

An app can open it too, such as a shop's cart from the right. See [A side sheet from an app](../../develop/apps.md#a-side-sheet-from-an-app). On a compact window only one modal is open at a time, so opening the sheet closes the menu.

## Read more

- [Side sheet](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/side-sheets/specs) and [Guidelines](https://m3.material.io/components/side-sheets/guidelines) of side sheets in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
