# Multi-browse carousel

The multi-browse layout shows at least one large, medium, and small carousel item.

```block
"@type": ItemList
view: carousel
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

A statement marked Morpheme is Morpheme's choice. The stored data has no field for the layout, so the stored data and the HTML on this page are the same as on the other layout pages. They are repeated here so that each layout page is complete. By default, a carousel is multi-browse, as the default theme, `material`, draws it. Another theme may choose differently. See [Overview](overview.md#layouts).

## About this layout

- The layout is best for browsing many items at once, like photos or event feeds. Snap-scrolling is recommended to ensure items are recognizable and consistently sized.
- On larger screens, more large and medium items are visible.
- Avoid using this layout if the carousel items need lots of text or have complicated imagery.
- At compact breakpoints, only show up to three carousel items if they have text; show more only if the items are easy to understand and recognize.

## Stored data

The `ItemList` block above has `view: carousel`. Each item is a `ListItem` with an `image`, a `name`, a `description` and a `url`. See [Specs](specs.md#what-it-reads).

## HTML

A carousel draws the stored data as this markup. It is Morpheme's mapping, inferred, and it uses the approved class names `mo-carousel` and `mo-carousel-item`.

```html
<ul class="mo-carousel" aria-label="Features">
  <li>
    <a class="mo-carousel-item" href="/speed/">
      <img src="/media/fast.webp" alt="" />
      <span>Fast</span>
      <span>Static pages served from the edge.</span>
    </a>
  </li>
  <li>
    <a class="mo-carousel-item" href="/security/">
      <img src="/media/safe.webp" alt="" />
      <span>Safe</span>
      <span>No database and no plugins to patch.</span>
    </a>
  </li>
  <li>
    <a class="mo-carousel-item" href="/simple/">
      <img src="/media/simple.webp" alt="" />
      <span>Simple</span>
      <span>One block, any theme.</span>
    </a>
  </li>
  <li>
    <a class="mo-carousel-item" href="/light/">
      <img src="/media/light.webp" alt="" />
      <span>Light</span>
      <span>Pages load before the logo does.</span>
    </a>
  </li>
</ul>
<a href="/features/">Show all</a>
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

- [Carousel guidelines](https://m3.material.io/components/carousel/guidelines) in Material Design 3: when to use this layout and how it scrolls.
- [Carousel](https://m3.material.io/components/carousel) in Material Design 3: the component and its layouts.
- [Carousel specs](specs.md): the fields a carousel reads, its states and its tokens.
- [Carousel overview](overview.md#layouts): the layouts and what each is best used for.
