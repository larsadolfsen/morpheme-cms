# Image grid guidelines

These guidelines say what to put in an image grid and how it adapts to the screen, for writers.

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
```

Material 3 has no Image grid, so these guidelines are built on the Material 3 guidance for Cards. A statement marked Morpheme's choice is a decision Morpheme made.

## For writers

About cards and their images:

- Cards should be easy to scan, and elements like text and images should be placed so that they clearly indicate hierarchy.
- Cards can include "photos, illustrations, and other graphics".
- Don't force content into cards when spacing, headlines, or dividers would create a simpler visual hierarchy.
- It isn't recommended to place text or icons on images. If it's necessary, ensure the background image provides sufficient contrast for the text.

Morpheme's choice:

- Pick the card kind with `variant`: `filled`, `elevated` or `outlined`. When none is picked, the grid uses `filled`.
- Pick 2, 3 or 4 columns, or leave the number of columns to the window width.
- Choose what a card shows under its image: the caption, the tags and the credit.
- Choose whether the tag filter shows. It is on when none is chosen.
- Choose whether a tap on a card opens the image bigger. It is on when none is chosen.
- Give every item an `image`. An item without one has nothing to show in a grid of images.
- Keep the `description` short. It is the caption, and a card shows it only when a writer turns the caption on.
- Give every image a `description` in its media record when it carries information, so a screen reader has its alt text. An image without one is decorative. See [Data](../../develop/data.md#references).
- Give the `ItemList` a `name`, and a `url` when the page has a place that shows every image.
- A collection is one `ItemList` block. See [Collections](../../develop/collections.md). Switch the `view` to `cards` when each item needs more text, or to `carousel` for items that scroll sideways. The data stays.

## Cards in a collection

About cards in a collection:

- Multiple cards can be grouped into collections displayed in a grid, list or carousel.
- By default, cards in a collection are coplanar. They share the same resting elevation unless they're picked up or dragged.
- "Card collections can be filtered in a variety of ways, including by date or alphabetical order." If a collection can be filtered, the filter must apply to each card in the collection, and filter or sort options "should be placed outside of the card collection".
- The default grid "can be customized in code to show cards in staggered or mosaic grids".

Morpheme's choice:

- Every card in a grid has the same card kind, so every card has the same resting state.
- The grid is a staggered grid: each card keeps the height of its image, and the cards pack into columns.
- Each image keeps its own aspect ratio, from the `width` and `height` of its media record, so the grid doesn't shift when the images load. See [Data](../../develop/data.md#references).
- A grid can have a tag filter. It sits above the grid, outside the cards. A writer turns it on or off, and it shows only when the shown images have two tags or more, because a filter shouldn't offer a single option.
- The grid has no sort.

## Adapting to the screen

About adaptive design, ergonomics and column-based layouts:

- As cards scale to adapt to different breakpoints, their position and alignment can change.
- Components like lists, cards and images should optimize space while filling the region of the screen that suits a breakpoint's ergonomic needs.
- In mobile layouts, components such as lists or cards are stretched to fit the full width of the screen without compromising visual quality or user experience.
- On large screens with an expanded breakpoint, use multiple columns to display content.
- Avoid extending UI elements across the screen when possible.
- On compact breakpoints, consider swapping cards for lists, which can display images and text in a more compact form.

Morpheme's choice: when no number of columns is picked, the grid has 2 columns on a window narrower than 37.5rem, 3 columns from 37.5rem and 4 columns from 75rem. A picked number of 2, 3 or 4 applies from 37.5rem, and a narrower window always has 2. Material 3 says only to use multiple columns on large screens. It sets no breakpoints or counts for a grid.

## Where to see all the images

Morpheme's choice: the `ItemList`'s `url` is where to see all its items. Give the `ItemList` a `url` when the site has a page that shows more images. See [Accessibility](accessibility.md).

## Read more

- [Card guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: usage, anatomy, collections and adaptive layouts for cards.
