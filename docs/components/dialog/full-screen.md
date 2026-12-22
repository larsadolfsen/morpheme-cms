# Full-screen dialog

A full-screen dialog covers the screen for a longer form, with a close button and a confirming action at the top

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-dialog mo-dialog--full-screen` |
| Tokens | `--mo-comp-full-screen-dialog-*` |

## Example

The HTML of a full-screen dialog:

```html
<dialog class="mo-dialog mo-dialog--full-screen" aria-labelledby="new-event-title">
  <header class="mo-dialog__header">
    <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Close">
      <svg aria-hidden="true">…</svg>
    </button>
    <h2 id="new-event-title" class="mo-dialog__headline">New event</h2>
    <button type="button" class="mo-button mo-button--text">Save</button>
  </header>
  <form method="dialog">…</form>
</dialog>
```

## Lightbox

The lightbox shows an image of a [card](../card/data.md#gallery) or [carousel](../carousel/data.md) block full size. It's a modal full-screen dialog, not a component of its own, and the block's `imageOpensIn` set to `lightbox` turns it on.

- **Header:** only a close icon button. Escape closes it too, and focus returns to the image the visitor chose
- **Images:** the block's images, one after the other in a row that snaps to each image, so a swipe, the arrow keys, or a trackpad moves one image. Each keeps its own proportions and is never cropped, with its caption under it
- **Previous and next:** icon buttons at the sides. On a touch screen only a keyboard or switch user gets them, because swiping is the way
- **Count:** "3 of 12", announced as the visitor moves, in an `aria-live="polite"` region
- **One copy:** the page holds no second copy of the images. The dialog reads the images the block shows when it opens, so a filter changes them
- **Without JavaScript:** a card's image is a link to the image file, so it still opens

```html
<dialog class="mo-dialog mo-dialog--full-screen mo-lightbox" aria-label="Images">
  <button class="mo-icon-button" aria-label="Close" data-lightbox-close>
    <span class="mo-icon" aria-hidden="true">close</span>
  </button>
  <ol class="mo-lightbox__track"></ol>
  <button class="mo-icon-button mo-lightbox__previous" aria-label="Previous image">
    <span class="mo-icon" aria-hidden="true">chevron_left</span>
  </button>
  <button class="mo-icon-button mo-lightbox__next" aria-label="Next image">
    <span class="mo-icon" aria-hidden="true">chevron_right</span>
  </button>
  <p class="mo-lightbox__count" aria-live="polite">1 of 12</p>
</dialog>
```

## Tokens

To change the full-screen dialog in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.full-screen-dialog`.

```css
:root {
  --mo-comp-full-screen-dialog-header-on-scroll-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-full-screen-dialog-container-color: var(--mo-sys-color-surface);
  --mo-comp-full-screen-dialog-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-full-screen-dialog-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-full-screen-dialog-header-container-height: 56px;
  --mo-comp-full-screen-dialog-header-container-color: var(--mo-sys-color-surface);
  --mo-comp-full-screen-dialog-header-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-full-screen-dialog-header-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-full-screen-dialog-header-on-scroll-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-full-screen-dialog-action-bar-container-height: 56px;
  --mo-comp-full-screen-dialog-action-bar-container-color: var(--mo-sys-color-surface);
  --mo-comp-full-screen-dialog-action-bar-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-full-screen-dialog-action-bar-on-scroll-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-full-screen-dialog-header-action-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-full-screen-dialog-header-action-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-full-screen-dialog-header-action-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-full-screen-dialog-header-action-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-full-screen-dialog-header-action-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-full-screen-dialog-header-action-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-full-screen-dialog-action-bar-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-full-screen-dialog-action-bar-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-full-screen-dialog-action-bar-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-full-screen-dialog-action-bar-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-full-screen-dialog-action-bar-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-full-screen-dialog-header-icon-size: 24px;
  --mo-comp-full-screen-dialog-header-headline-color: var(--mo-sys-color-on-surface);
  --mo-comp-full-screen-dialog-header-headline-font: var(--mo-sys-typescale-title-large-font);
  --mo-comp-full-screen-dialog-header-headline-line-height: var(--mo-sys-typescale-title-large-line-height);
  --mo-comp-full-screen-dialog-header-headline-size: var(--mo-sys-typescale-title-large-size);
  --mo-comp-full-screen-dialog-header-headline-weight: var(--mo-sys-typescale-title-large-weight);
  --mo-comp-full-screen-dialog-header-headline-tracking: var(--mo-sys-typescale-title-large-tracking);
  --mo-comp-full-screen-dialog-with-divider-divider-color: var(--mo-sys-color-surface-variant);
  --mo-comp-full-screen-dialog-with-divider-divider-height: 1px;
  --mo-comp-full-screen-dialog-header-action-hover-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-hover-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-action-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-full-screen-dialog-action-bar-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-full-screen-dialog-header-action-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-action-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-full-screen-dialog-action-bar-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-full-screen-dialog-header-action-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-action-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-header-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-full-screen-dialog-action-bar-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-full-screen-dialog-action-bar-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
}
```

## Read more

- [Dialog](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/dialogs/specs) and [Guidelines](https://m3.material.io/components/dialogs/guidelines) of dialogs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
