# Multi-browse carousel

The multi-browse layout shows at least one large, medium, and small carousel item.

```block
"@type": ItemList
view: carousel
variant: multi-browse
name: Features
url: /features/
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    image: /media/fast.webp
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    image: /media/safe.webp
    url: /security/
  - name: Simple
    description: One block, any theme.
    image: /media/simple.webp
    url: /simple/
  - name: Light
    description: Pages load before the logo does.
    image: /media/light.webp
    url: /light/
```

A statement marked Morpheme is Morpheme's choice. In the stored data above, `variant` is `multi-browse`. The stored data on the other layout pages differs only in `variant`, and the HTML in its layout classes. See [Overview](overview.md#layouts).

## About this layout

- The layout is best for browsing many items at once, like photos or event feeds. Snap-scrolling is recommended to ensure items are recognizable and consistently sized.
- On larger screens, more large and medium items are visible.
- Avoid using this layout if the carousel items need lots of text or have complicated imagery.
- At compact breakpoints, only show up to three carousel items if they have text; show more only if the items are easy to understand and recognize.

## Stored data

The `ItemList` block above has `view: carousel`. Each item is a `ListItem` with an `image`, a `name`, a `description` and a `url`. See [Specs](specs.md#what-it-reads).

## HTML

A carousel draws the stored data as this markup. The mapping of the fields to the parts is inferred. The markup leaves out each item's image, the visually hidden "more" text in each link item, the `data-carousel-*` attributes, the previous and next buttons, and the page indicator. The `ul` has `tabindex="0"` only when no item holds anything that takes focus.

```html
<div class="mo-carousel mo-is-contained mo-is-multi-browse" role="region" aria-roledescription="carousel" aria-label="Features">
  <ul class="mo-carousel__items" aria-label="Features">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 3">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/speed/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Fast</span>
            <span class="mo-block-carousel__item-text">Static pages served from the edge.</span>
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
            <span class="mo-block-carousel__item-text">No database and no plugins to patch.</span>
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

## Measurements

The container holds large, medium and small carousel items, and multi-browse carousels have padding on both sides of the container.

| Attribute | Value |
| :--- | :--- |
| Alignment | Vertically centered |
| Leading/trailing padding | 16dp |
| Top/bottom padding | 8dp |
| Padding between elements | 8dp |
| Large item width | Dynamic, or user-set |
| Medium item width | Dynamic |
| Small item width | 40–56dp, dynamic |
| Item corner radius | 28dp |

These are values, not tokens, so this page gives them no token names.

## Tokens

A theme that draws this layout fills the Carousel's one token set. The page [Specs](specs.md#tokens) says where each value comes from: most values are the light, default values, and the token file supplies the role names and the seven values with no value text. The CSS writes the outline width as `1px`; the step from `1dp` to `1px` is inferred.

```css
:root {
  --mo-carousel-item-with-outline-outline-color: var(--mo-color-outline);
  --mo-carousel-item-with-outline-outline-width: 1px;
  --mo-carousel-item-container-color: var(--mo-color-surface);
  --mo-carousel-item-container-elevation: var(--mo-elevation-level0);
  --mo-carousel-item-container-shadow-color: var(--mo-color-shadow);
  --mo-carousel-item-container-surface-tint-layer-color: var(--mo-color-surface-tint);
  --mo-carousel-item-container-shape: var(--mo-shape-corner-extra-large);
  --mo-carousel-item-hover-container-elevation: var(--mo-elevation-level1);
  --mo-carousel-item-hover-state-layer-color: var(--mo-color-on-surface);
  --mo-carousel-item-hover-state-layer-opacity: var(--mo-state-hover-state-layer-opacity);
  --mo-carousel-item-with-outline-hover-outline-color: var(--mo-color-outline);
  --mo-carousel-item-with-outline-focus-outline-color: var(--mo-color-on-surface);
  --mo-carousel-item-focus-indicator-color: var(--mo-color-secondary);
  --mo-carousel-item-focus-indicator-thickness: var(--mo-state-focus-indicator-thickness);
  --mo-carousel-item-focus-indicator-outline-offset: var(--mo-state-focus-indicator-outer-offset);
  --mo-carousel-item-focus-container-elevation: var(--mo-elevation-level0);
  --mo-carousel-item-focus-state-layer-color: var(--mo-color-on-surface);
  --mo-carousel-item-focus-state-layer-opacity: var(--mo-state-focus-state-layer-opacity);
  --mo-carousel-item-with-outline-pressed-outline-color: var(--mo-color-outline);
  --mo-carousel-item-pressed-container-elevation: var(--mo-elevation-level0);
  --mo-carousel-item-pressed-state-layer-color: var(--mo-color-on-surface);
  --mo-carousel-item-pressed-state-layer-opacity: var(--mo-state-pressed-state-layer-opacity);
  --mo-carousel-item-disabled-container-elevation: var(--mo-elevation-level0);
  --mo-carousel-item-disabled-container-opacity: 0.38;
  --mo-carousel-item-disabled-container-color: var(--mo-color-surface);
  --mo-carousel-item-with-outline-disabled-outline-color: var(--mo-color-outline);
  --mo-carousel-item-with-outline-disabled-outline-opacity: 0.12;
}
```

## Read more

- [Carousel specs](specs.md): the fields a carousel reads, its states and its tokens.
- [Carousel overview](overview.md#layouts): the layouts and what each is best used for.
- [Carousel guidelines](https://m3.material.io/components/carousel/guidelines) in Material Design 3: when to use this layout and how it scrolls.
- [Carousel specs](https://m3.material.io/components/carousel/specs) in Material Design 3: the measurements of this layout.
- [Carousel](https://m3.material.io/components/carousel) in Material Design 3: the component and its layouts.
