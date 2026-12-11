# Image grid

An image grid shows items as a grid of images with optional captions, drawn from an `ItemList` block with `view: image-grid`.

```block
"@type": ItemList
view: image-grid
variant: filled
name: Our work
url: /work/
itemListElement:
  - name: Harbor
    description: A morning at the old harbor.
    image: /media/harbor.webp
    url: /work/harbor/
  - name: Market
    description: The Saturday market.
    image: /media/market.webp
    url: /work/market/
  - name: Studio
    image: /media/studio.webp
```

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

Material 3 has no image grid, so Morpheme builds it from the Material 3 Card. The HTML, the class names and the CSS above are Morpheme's choice, and the Card's own classes are `mo-card` with `mo-is-filled`, `mo-is-elevated` or `mo-is-outlined`. The CSS is shortened to the rules this example needs. The example shows the filled card kind, with the caption turned on and three columns picked. The filter, the viewer, the `srcset` of each image and its blurred preview are left out. The hover and focus state layers are listed in Specs and not drawn in this example. See [Specs](specs.md#tokens).

## What it is

Material 3 has no Image grid component. Morpheme builds it from the Card, which is the Material 3 component that holds images in a collection. For Cards:

- Cards can include photos, illustrations and other graphics as an image.
- Multiple cards can be grouped together into collections displayed in a grid, list or carousel.
- The default grid can be customized in code to show cards in staggered or mosaic grids.

Material 3 lists the web implementation of Cards as "Unavailable". Morpheme draws the grid itself.

Morpheme's choice: an image grid is a list of cards. Each item is a `li` that holds one card, and the card is a link to its image. See [Specs](specs.md#the-element-it-is).

## When to use it

Morpheme's choice:

- Use an image grid for a collection of images that people look through, such as photos, work samples or products shown only as images.
- When each item needs more than a short caption, use [cards](../card/overview.md) instead. Do not force content into cards when spacing, headlines or dividers would create a simpler hierarchy.
- When the items should scroll sideways, use a [carousel](../carousel/overview.md).

See [Guidelines](guidelines.md) and [Collections](../../develop/collections.md#views).

## Which views draw it

| `view` | Component |
| :--- | :--- |
| `image-grid` | Image grid |

The other views of an `ItemList` draw other components, so a collection can change its look without changing its data. See [Collections](../../develop/collections.md#views).

## Variants

The card kind is stored as `variant`. A writer can pick one of three. When none is picked, the image grid uses `filled`.

| `variant` | Card kind | Class |
| :--- | :--- | :--- |
| `filled` (default) | [Filled card](../card/filled.md) | `mo-card mo-is-filled` |
| `elevated` | [Elevated card](../card/elevated.md) | `mo-card mo-is-elevated` |
| `outlined` | [Outlined card](../card/outlined.md) | `mo-card mo-is-outlined` |

The stored data above shows `variant: filled`. The other two values are `variant: elevated` and `variant: outlined`. The three kinds have no pages of their own here, because the image grid is the same in each. Only the card's container differs. See [Specs](specs.md#tokens).

## What a writer can choose

- Whether the grid has 2, 3 or 4 columns. When none is picked, the number of columns follows the window width.
- The card kind, from `variant`.
- What a card shows under its image: a caption, tags and a credit.
- Whether a tag filter shows above the grid.
- Whether a tap on a card opens the image bigger.

## What it reads

The `image-grid` view reads the fields every item shares. See [Data](../../develop/data.md) and [Collections](../../develop/collections.md#items).

| Item field | Drawn as |
| :--- | :--- |
| `image` | the image at the top of the card |
| `description` | the card's caption (inferred) |
| `name` | the item's name, not drawn as a headline (inferred) |
| `url` | the address the item points to |

The `ItemList`'s own `name` is the name of the collection, and its `url` is where to see all its items. How each field maps to an element is in [Specs](specs.md#what-it-reads).

## Read more

- [Specs](specs.md): the element it is, anatomy, states, measurements and the tokens it maps.
- [Guidelines](guidelines.md): what to put in an image grid and how it adapts to the screen.
- [Accessibility](accessibility.md): keyboard, labels and what the grid keeps.
- [Cards](https://m3.material.io/components/cards/guidelines) in Material Design 3: when to use cards and how to group them in collections.
- [Cards](https://m3.material.io/components/cards) in Material Design 3: the overview of the Card, including its web implementation.
