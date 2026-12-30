# Full-screen carousel

A full-screen carousel, with `componentType: FullScreenCarousel`, shows as a hero carousel from 840 dp wide and in landscape

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `FullScreenCarousel` |
| Class | `mo-carousel mo-carousel--contained mo-carousel--full-screen` |
| Tokens | `--mo-comp-carousel-item-*` |

## HTML

The site renders the block as this HTML. To keep the example short, it leaves out:

- Each item's image
- The visually hidden "more" text in each link item
- The `data-carousel-*` attributes
- The previous and next buttons, and the page indicator

The `ul` has `tabindex="0"` only when no item holds anything that takes focus.

```html
<div class="mo-carousel mo-carousel--contained mo-carousel--full-screen" role="region" aria-roledescription="carousel" aria-label="Features">
  <ul class="mo-carousel__items" aria-label="Features">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 3">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/speed/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Fast</span>
            <span class="mo-block-carousel__item-text">Pages are served from the edge.</span>
          </span>
        </a>
      </div>
      <span class="mo-carousel__item-ring" aria-hidden="true"></span>
    </li>
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="2 of 3">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/security/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Safe</span>
            <span class="mo-block-carousel__item-text">There's no plugin to attack.</span>
          </span>
        </a>
      </div>
      <span class="mo-carousel__item-ring" aria-hidden="true"></span>
    </li>
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="3 of 3">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/simple/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Simple</span>
            <span class="mo-block-carousel__item-text">One block, any theme.</span>
          </span>
        </a>
      </div>
      <span class="mo-carousel__item-ring" aria-hidden="true"></span>
    </li>
  </ul>
</div>
```

## Lightbox

The lightbox shows the images and videos of a [card](../card/data.md#media-in-a-card) or carousel block full size, as a full-screen carousel in a modal `dialog`. It isn't a component of its own: the block's `lightbox` turns it on. Choosing an image, in the carousel, in a gallery, or on a carousel's Show all page, opens it

- **Layout:** the carousel's own layouts, with the same rules as on the page. In portrait on a compact or medium window it is the full-screen layout: one item at a time, edge to edge. From 840 dp wide and in landscape it is the hero layout: a large item with the edge of the next one showing. The items snap, so a swipe, a trackpad, or the keys move one item. The lightbox shows the whole photo, never cropped, and a video keeps its own proportions and plays while its item is shown
- **Opening and closing:** the item grows from the image that was chosen, and closing shrinks it back into that image. With reduced motion, or when that image is off screen, the lightbox only fades
- **Close:** Escape and the browser's Back close it as well as the close button, and focus returns to the item the visitor chose
- **Controls:** the close, zoom, previous and next buttons sit on top of the item in the full-screen layout. In the hero layout they sit above and below the carousel, never over it. The count sits at the bottom of the item in the full-screen layout and between Previous and Next in the hero layout
- **Zoom:** a double tap or double click zooms an image in round the point chosen, never beyond its own size, and again zooms it out. A pinch of two fingers or a touchpad, and the plus and minus keys, zoom too. **Zoom in** and **Zoom out** icon buttons in the header do the same step. A zoomed image moves with a drag, as far as its edges meet the window's and no further. Moving to another item, or closing, puts the zoom back to fit
- **Count:** "3 of 12", announced as the visitor moves, in an `aria-live="polite"` region
- **One copy:** the page holds no second copy of the images. The dialog reads the images the block shows when it opens, so a filter changes them
- **What opens it:** an element inside the dialog's parent element. Around an image, it has `data-lightbox-image`, and `data-caption` for the caption. When it's a link, its `href` is the image the lightbox shows. Around a video, it has the player's address in `data-lightbox-video`, the video's name in `data-title`, and its width divided by its height in `data-aspect`
- **Without JavaScript:** a card's image is a link to the image file, so it still opens

To keep the example short, it leaves out the dialog's own classes:

```html
<dialog class="mo-lightbox__modal" aria-label="Images" data-lightbox>
  <div class="mo-lightbox">
    <div class="mo-lightbox__header">
      <button type="button" class="mo-icon-button" aria-label="Close" data-dialog-close>
        <span class="mo-icon" aria-hidden="true">close</span>
      </button>
      <div class="mo-lightbox__zoom">
        <button type="button" class="mo-icon-button" aria-label="Zoom out" disabled>
          <span class="mo-icon" aria-hidden="true">remove</span>
        </button>
        <button type="button" class="mo-icon-button" aria-label="Zoom in" disabled>
          <span class="mo-icon" aria-hidden="true">add</span>
        </button>
      </div>
    </div>
    <div class="mo-lightbox__content">
      <div class="mo-lightbox__stage">
        <button type="button" class="mo-icon-button mo-lightbox__previous" aria-label="Previous image">
          <span class="mo-icon" aria-hidden="true">keyboard_arrow_left</span>
        </button>
        <ul class="mo-lightbox__track" tabindex="0" aria-label="Images"></ul>
        <button type="button" class="mo-icon-button mo-lightbox__next" aria-label="Next image">
          <span class="mo-icon" aria-hidden="true">keyboard_arrow_right</span>
        </button>
        <p class="mo-lightbox__count" aria-live="polite">1 of 12</p>
      </div>
    </div>
  </div>
</dialog>
```

To change the lightbox in your theme, set these tokens. The values shown are the base theme's.

```css
:root {
  --mo-comp-lightbox-ink: var(--mo-comp-theme-on-scrim-colour, var(--mo-sys-color-surface));
  --mo-comp-lightbox-zoom-double-tap: 2;
}
```

## Tokens

To change this layout in your theme, set the carousel item tokens. Material 3's dp values are written as CSS `px`.

```css
:root {
  --mo-comp-carousel-item-with-outline-outline-color: var(--mo-sys-color-outline);
  --mo-comp-carousel-item-with-outline-outline-width: 1px;
  --mo-comp-carousel-item-container-color: var(--mo-sys-color-surface);
  --mo-comp-carousel-item-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-carousel-item-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-carousel-item-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-carousel-item-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-carousel-item-hover-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-carousel-item-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-carousel-item-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-carousel-item-with-outline-hover-outline-color: var(--mo-sys-color-outline);
  --mo-comp-carousel-item-with-outline-focus-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-carousel-item-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-carousel-item-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-carousel-item-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-carousel-item-focus-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-carousel-item-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-carousel-item-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-carousel-item-with-outline-pressed-outline-color: var(--mo-sys-color-outline);
  --mo-comp-carousel-item-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-carousel-item-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-carousel-item-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-carousel-item-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-carousel-item-disabled-container-opacity: 0.38;
  --mo-comp-carousel-item-disabled-container-color: var(--mo-sys-color-surface);
  --mo-comp-carousel-item-with-outline-disabled-outline-color: var(--mo-sys-color-outline);
  --mo-comp-carousel-item-with-outline-disabled-outline-opacity: 0.12;
}
```

## Read more

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [Carousel](overview.md), for where it's used, the [fields](data.md#fields) a carousel reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/carousel/specs) and [Guidelines](https://m3.material.io/components/carousel/guidelines) of carousels in Material 3, for the layout's measurements and when to use it

## What's missing

None.

## Open questions

None.
