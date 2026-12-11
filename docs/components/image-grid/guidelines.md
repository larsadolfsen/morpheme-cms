# Image grid guidelines

These guidelines say what to put in an image grid and how it adapts to the screen, for writers and theme makers.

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
```

Material 3 has no Image grid, so these guidelines are built on the Material 3 guidance for Cards. A statement marked Morpheme's choice is a decision Morpheme made.

## For writers

About cards and their images:

- Cards should be easy to scan, and elements like text and images should be placed so that they clearly indicate hierarchy.
- Cards can include "photos, illustrations, and other graphics".
- Don't force content into cards when spacing, headlines, or dividers would create a simpler visual hierarchy.
- It isn't recommended to place text or icons on images. If it's necessary, ensure the background image provides sufficient contrast for the text.

Morpheme's choice:

- Give every item an `image`. An item without one has nothing to show in a grid of images.
- Keep the `name` short, and use the `description` only when the caption needs one more line.
- Give every image a `description` in its media record when it carries information, so a screen reader has its alt text. An image without one is decorative. See [Data](../../develop/data.md#references).
- Give the `ItemList` a `name`, which is the grid's accessible name, and a `url` when the page has a place that shows every image.
- A collection is one `ItemList` block. See [Collections](../../develop/collections.md). Switch the `view` to `cards` when each item needs more text, or to `carousel` for items that scroll sideways. The data stays.

## For theme makers

About cards in a collection:

- Multiple cards can be grouped into collections displayed in a grid, list or carousel.
- By default, cards in a collection are coplanar. They share the same resting elevation unless they're picked up or dragged.
- "Card collections can be filtered in a variety of ways, including by date or alphabetical order." If a collection can be filtered, the filter must apply to each card in the collection, and filter or sort options "should be placed outside of the card collection".
- The default grid "can be customized in code to show cards in staggered or mosaic grids".

Morpheme's choice:

- Give every item the same resting state. The grid has no container, so it has no elevation to share.
- A theme chooses the number of columns and the aspect ratio of the images. The data stores neither.
- Use the `width` and `height` of each image's media record to reserve its space, so the grid doesn't shift when the images load. See [Data](../../develop/data.md#references).
- A staggered or mosaic grid is a theme's choice and doesn't change the stored data.
- The data has no filter or sort field, so a grid has none.

## Adapting to the screen

About adaptive design, ergonomics and column-based layouts:

- As cards scale to adapt to different breakpoints, their position and alignment can change.
- Components like lists, cards and images should optimize space while filling the region of the screen that suits a breakpoint's ergonomic needs.
- In mobile layouts, components such as lists or cards are stretched to fit the full width of the screen without compromising visual quality or user experience.
- On large screens with an expanded breakpoint, use multiple columns to display content.
- Avoid extending UI elements across the screen when possible.
- On compact breakpoints, consider swapping cards for lists, which can display images and text in a more compact form.

Morpheme's choice: the number of columns grows with the window. Material 3 says only to use multiple columns on large screens. It sets no breakpoints or counts for a grid, so a theme chooses them.

## Where to see all the images

Morpheme's choice: the `ItemList`'s `url` is where to see all its items, and by default it is drawn as a "Show all" link after the grid; another theme may draw it differently. Give the `ItemList` a `url` when the site has a page that shows more images. See [Accessibility](accessibility.md).

## Read more

- [Card guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: usage, anatomy, collections and adaptive layouts for cards.
