# Modal bottom sheet

A modal bottom sheet opens over a scrim, and you close it before you can use the page again

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-sheet` `mo-sheet--bottom` `mo-sheet--modal` |
| Tokens | `--mo-comp-sheet-bottom-*` |

## Example

The HTML of a modal bottom sheet:

```html
<dialog class="mo-sheet mo-sheet--bottom mo-sheet--modal" aria-labelledby="promo-title">
  <button type="button" class="mo-sheet__drag-handle" aria-label="Resize"></button>
  <h2 id="promo-title">10% off your first order</h2>
  <p>Sign up and save on your first order.</p>
  <a class="mo-button mo-button--filled" href="/shop/">Shop now</a>
</dialog>
```

- **Promotion:** Morpheme makes the `dialog`, and the sheet's classes are on a `div` inside it. See [What the visitor gets](../../apps/promotions.md#what-the-visitor-gets)
- **Opening:** the sheet opens with `showModal()`, or from a button with `command="show-modal"` and `commandfor`, so the page behind it is inert
- **Closing:** `closedby="any"` lets Escape and a tap on the scrim close it. `overscroll-behavior: contain` on the sheet and its `::backdrop` keeps the page behind from scrolling

## Drag handle

On a compact window the drag handle changes the sheet's height between its start height and full height, which is as high as the window allows, minus a gap at the top:

- **Dragging:** pull the handle, the header or the content up to open the sheet to full height. Pull down to return to the start height, and pull further down, or flick down, to close it
- **Selecting:** a tap, Space or Enter on the handle switches between the start height and full height. `aria-expanded` on the handle is `true` at full height
- **Touch target:** the handle's button is 48px high, with the bar centered in it
- **Wider windows:** from the medium width the handle no longer changes the height: a dialog and a side sheet hide it, and a sheet with margins keeps it as a bar

## Tokens

To change the modal bottom sheet in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.sheet.bottom`.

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

- [Bottom sheet](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/bottom-sheets/specs) and [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines) of bottom sheets in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
