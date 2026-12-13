# Uncontained multi-aspect ratio carousel

An uncontained multi-aspect ratio carousel is a carousel with `componentType: UncontainedMultiAspectRatioCarousel`, and this page has its stored data, its markup, and the tokens a theme fills

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `UncontainedMultiAspectRatioCarousel` |
| Class | `mo-carousel mo-is-multi-aspect` |
| Tokens | `--mo-comp-carousel-item-*` |

## Example

A `UncontainedMultiAspectRatioCarousel` block with 3 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "UncontainedMultiAspectRatioCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "image": {
          "@id": "m1fa"
        },
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "There's no plugin to attack.",
        "image": {
          "@id": "m2sa"
        },
        "url": "/security/"
      }
    },
    {
      "@type": "ListItem",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Simple",
        "description": "One block, any theme.",
        "image": {
          "@id": "m3si"
        },
        "url": "/simple/"
      }
    }
  ]
}
```

Each item's width follows its image's aspect ratio, from the `width` and `height` in the image's media record. See [Every image is an ImageObject](../../foundations/media.md#every-image-is-an-imageobject).

## HTML

A carousel draws the stored data as this markup. The markup leaves out each item's image, the visually hidden "more" text in each link item, the `data-carousel-*` attributes, the previous and next buttons, and the page indicator. The `ul` has `tabindex="0"` only when no item holds anything that takes focus.

```html
<div class="mo-carousel mo-is-multi-aspect" role="region" aria-roledescription="carousel" aria-label="Features">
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

## Tokens

A theme that draws this layout fills the carousel item tokens. The CSS writes dp values as CSS `px`.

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

- [Carousel](overview.md), for where Morpheme uses it, the [fields](data.md#fields) a carousel reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/carousel/specs) and [Guidelines](https://m3.material.io/components/carousel/guidelines) of carousels in Material 3, for the layout's measurements and when to use it

## What's missing

None.

## Open questions

None.
