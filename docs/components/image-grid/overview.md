# Image grid

An image grid shows each entry of an `ItemList` as an image or video tile in a staggered grid, and opens it larger in a viewer.

```block
"@type": ItemList
componentType: ImageGrid
name: Our work
itemListElement:
  - "@type": ListItem
    position: 1
    item:
      "@type": Thing
      name: A morning at the old harbor.
      image: /media/harbor.webp
  - "@type": ListItem
    position: 2
    item:
      "@type": Thing
      name: The Saturday market.
      image: /media/market.webp
  - "@type": ListItem
    position: 3
    item:
      "@type": Thing
      image: /media/studio.webp
```

Material 3 has no image grid. Its Grids & spacing foundation places content on a column grid, and each tile is a Material 3 card.

## Component types

| `componentType` | Page |
| :--- | :--- |
| `ImageGrid` | This page |

## Fields

An image grid reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `image`, `video` | `item` | The tile |
| `image` as an avatar | `item` | The tile, full size |
| `icon`, `iconColor` | `ListItem` | The tile, an icon on its color |
| `name` | `item` | The caption. Without one, the caption from the image's media record shows |

An image grid keeps every other field and doesn't show it. The block can also fill the grid with the images and videos that have certain tags, instead of stored entries.

Tiles sit on the grid. Without `columnSpan`, a tile is 2 columns wide: 2 per row at compact, 4 at medium, and 6 at expanded and wider. See [Grid](../../foundations/data-model.md#grid).

## Markup

The grid is a `ul` of cards, each a link to its image. The markup leaves out the filter, the viewer, each image's `srcset`, and its blurred preview:

```html
<div class="mo-block-imagegrid mo-is-not-prose mo-is-in-text" data-imagegrid data-open>
  <ul class="mo-staggered-grid mo-block-imagegrid__grid" data-columns="3">
    <li data-tags="" data-index="0" data-caption="A morning at the old harbor.">
      <a class="mo-card mo-is-filled mo-has-media" href="/media/harbor.webp" data-image>
        <div class="mo-card__media-slot">
          <span class="mo-card__media" style="aspect-ratio: 1.5">
            <picture>
              <img src="/media/harbor.webp" width="1200" height="800" alt="Boats in the old harbor at sunrise." loading="eager" decoding="async" fetchpriority="high" />
            </picture>
          </span>
        </div>
        <div class="mo-card__body">
          <div class="mo-card__supporting">A morning at the old harbor.</div>
        </div>
      </a>
    </li>
    <li data-tags="" data-index="1" data-caption="The Saturday market.">
      <a class="mo-card mo-is-filled mo-has-media" href="/media/market.webp" data-image>
        <div class="mo-card__media-slot">
          <span class="mo-card__media" style="aspect-ratio: 1.5">
            <picture>
              <img src="/media/market.webp" width="1200" height="800" alt="Stalls at the Saturday market." loading="eager" decoding="async" />
            </picture>
          </span>
        </div>
        <div class="mo-card__body">
          <div class="mo-card__supporting">The Saturday market.</div>
        </div>
      </a>
    </li>
    <li data-tags="" data-index="2">
      <a class="mo-card mo-is-filled mo-has-media" href="/media/studio.webp" data-image aria-label="Image">
        <div class="mo-card__media-slot">
          <span class="mo-card__media" style="aspect-ratio: 1.5">
            <picture>
              <img src="/media/studio.webp" width="1200" height="800" alt="" loading="lazy" decoding="async" />
            </picture>
          </span>
        </div>
      </a>
    </li>
  </ul>
</div>
```

The CSS, shortened to the rules this example needs:

```css
.mo-staggered-grid {
  margin: 0;
  padding: 0;
  list-style: none;
  column-count: var(--mo-comp-grid-columns);
  column-gap: var(--mo-comp-card-gap, 0.5rem);
}

.mo-staggered-grid > * {
  break-inside: avoid;
  margin-block-end: var(--mo-comp-card-gap, 0.5rem);
}

.mo-block-imagegrid__grid[data-columns='3'] {
  --mo-comp-grid-columns: 3;
}

.mo-card {
  display: block;
  border-radius: var(--mo-comp-elevated-card-container-shape, var(--mo-comp-block-radius));
  padding: var(--mo-comp-card-padding, var(--mo-ref-space-200));
}

a.mo-card {
  color: inherit;
  text-decoration: none;
}

.mo-card.mo-is-filled {
  background: var(--mo-comp-filled-card-container-color, var(--mo-sys-color-surface-container-highest, var(--mo-comp-block-tint)));
}

.mo-card.mo-has-media {
  position: relative;
  padding: 0;
  overflow: hidden;
}

.mo-card__media {
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: inherit;
}

.mo-card__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

## Accessibility

- The grid is a `ul` of `li`, one card each. A card is a native link to its image, and Enter opens it in the viewer
- A card's name comes from its image's alt text and its caption. An image without alt text is decorative. When a card would have no name, it gets the image's caption from its record, or the site's word for "Image"
- The filter's chips are buttons that say whether they're pressed, and a count of the shown images is announced after each choice
- The viewer is a modal dialog with a name. Its close, previous, and next buttons have names, and the position, like "2 of 5", is announced
- The focus indicator follows the card's corners. A theme must keep it visible, with the base theme's contrast

## Deviations from Material 3

None. Material 3 has no image grid.

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and where each part shows
- [Card](../card/overview.md), the component each tile is
- [Data](../../develop/data.md#references), for an image's media record and its alt text
- [Cards](https://m3.material.io/components/cards/overview) in Material 3, the component each tile is built from

## Notes

- `ImageGrid` is a name of Morpheme's own. Material 3 has no image grid, so the name needs the owner's approval
- The code stores the tile's card variant as `filled`, `elevated`, or `outlined`. The data model has no place for a card variant inside another component. Where does it go?
- The code links a tile to its image file, not to the `item`'s `url`, and shows no headline (`theme/blocks/imagegrid/View.tsx:87`)
