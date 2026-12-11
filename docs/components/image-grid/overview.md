# Image grid

An image grid shows items as a grid of images with optional captions, drawn from an `ItemList` block with `view: image-grid`.

```block
"@type": ItemList
view: image-grid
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
<ul class="mo-image-grid" role="list" aria-label="Our work">
  <li>
    <a href="/work/harbor/">
      <figure>
        <img src="/media/harbor.webp" alt="Boats in the old harbor at sunrise." width="1200" height="800" />
        <figcaption>
          <strong>Harbor</strong>
          <span>A morning at the old harbor.</span>
        </figcaption>
      </figure>
    </a>
  </li>
  <li>
    <a href="/work/market/">
      <figure>
        <img src="/media/market.webp" alt="Stalls at the Saturday market." width="1200" height="800" />
        <figcaption>
          <strong>Market</strong>
          <span>The Saturday market.</span>
        </figcaption>
      </figure>
    </a>
  </li>
  <li>
    <figure>
      <img src="/media/studio.webp" alt="" width="1200" height="800" />
      <figcaption>
        <strong>Studio</strong>
      </figcaption>
    </figure>
  </li>
</ul>
<a href="/work/">Show all</a>
```

```css
.mo-image-grid {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
}

.mo-image-grid img {
  border-radius: var(--mo-filled-card-container-shape);
  display: block;
  height: auto;
  width: 100%;
}

.mo-image-grid a:focus-visible {
  outline: var(--mo-filled-card-focus-indicator-thickness) solid var(--mo-filled-card-focus-indicator-color);
  outline-offset: var(--mo-filled-card-focus-indicator-outline-offset);
}
```

Material 3 has no image grid, so Morpheme builds it from the Material 3 Card. The HTML, the class and the CSS above are Morpheme's choice. The markup is inferred from what the data model stores and from the HTML elements a list of figures is. The number of columns and the aspect ratio are the theme's choice, because the data stores neither. The CSS shows only the container shape and the focus indicator of the Card's Filled set, and each mapping is inferred. The hover and pressed state layers and the focus state layer are listed in Specs and not drawn in this example. See [Specs](specs.md#tokens).

## What it is

Material 3 has no Image grid component. Morpheme builds it from the Card, which is the Material 3 component that holds images in a collection. For Cards:

- Cards can include photos, illustrations and other graphics as an image.
- Multiple cards can be grouped together into collections displayed in a grid, list or carousel.
- The default grid can be customized in code to show cards in staggered or mosaic grids.

Material 3 lists the web implementation of Cards as "Unavailable". Morpheme draws the grid itself.

Morpheme's choice: an image grid is a list of figures. Each item is a `li` with a `figure`, an `img` and an optional `figcaption`. See [Specs](specs.md#the-element-it-is).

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

## What it reads

The `image-grid` view reads the fields every item shares. See [Data](../../develop/data.md) and [Collections](../../develop/collections.md#items).

| Item field | Drawn as |
| :--- | :--- |
| `image` | the image in the item's `figure` |
| `name` | the caption's title (inferred) |
| `description` | the caption's text (inferred) |
| `url` | the item links to this address |

The `ItemList`'s own `name` is the grid's accessible name, and its `url` is where to see all the items. The grid has no variants, so it has no variant pages. How each field maps to an element is in [Specs](specs.md#what-it-reads).

## Read more

- [Specs](specs.md): the element it is, anatomy, states, measurements and the tokens it maps.
- [Guidelines](guidelines.md): what to put in an image grid and how it adapts to the screen.
- [Accessibility](accessibility.md): keyboard, labels and what a theme must keep.
- [Cards](https://m3.material.io/components/cards/guidelines) in Material Design 3: when to use cards and how to group them in collections.
- [Cards](https://m3.material.io/components/cards) in Material Design 3: the overview of the Card, including its web implementation.
