# Carousel guidelines

These guidelines say which layout and scrolling a carousel uses, what to put in its items and how it adapts to the screen, for writers and theme makers.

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
```

A statement marked Morpheme is Morpheme's choice.

## For writers

- Carousel items emphasize visuals, but can also contain brief text that adapts to the item size.
- Item text is optional and should be brief. If the items need a lot of text, consider the uncontained layout or a series of cards.
- Text should always be understandable at each size. Consider brief labels on smaller items.
- Avoid exceeding two lines of text in carousel items at compact breakpoints unless the background is simple, like a single color.
- Do: set the large carousel item size to ensure the images and text are easy to read and recognize.
- Don't: avoid setting carousel items so small that the image isn't recognizable.
- Carousel items must be fully visible on-screen, except in the uncontained layout.

Morpheme:

- Give every item an `image`. A carousel is primarily visual.
- Keep the `name` and `description` short. A large item shows its full title and label text, a medium item hides the title text and a small item abbreviates the label text, so a short text is the one that fits at every size.
- A collection is one `ItemList` block. See [Collections](../../develop/collections.md). Switch the `view` to `cards` when each item needs more text. The data stays.

## Choosing a layout

This table lists what each layout is best used for. Morpheme: the stored `variant` is the layout, and a carousel with no `variant` is multi-browse. See [Overview](overview.md#layouts).

| Layout | Best used for |
| :--- | :--- |
| [Multi-browse](multi-browse.md) | Browsing many visual items at once (like photos), dynamic designs |
| [Uncontained](uncontained.md) | Highly-customized or text-heavy carousels, stacked imaged and text, traditional carousel behavior |
| [Hero](hero.md) | Spotlighting very large visual items (like a movie or featured app) |
| [Center-aligned hero](center-aligned-hero.md) | Centered, large visual items |
| [Full-screen](full-screen.md) | Vertically-scrolling video or image feeds, immersive experiences |

Material 3's Overview says there are six layouts, and its Guidelines say "There are four carousel layouts" above a table of five rows. This page keeps the table as the Guidelines print it, and the Overview and the layout pages list all six.

All of these layouts can be centered, though center-aligned hero is the most common centered carousel. The [uncontained multi-aspect ratio](uncontained-multi-aspect-ratio.md) layout has no row in this table.

## For theme makers

Carousels can scroll in two ways:

- Default: standard scrolling. Recommended for uncontained layouts.
- Snap-scrolling: scrolled items snap to the carousel's layout. Recommended for multi-browse, hero and full-screen layouts.

Scrolling:

- Items snap to the grid when released.
- Carousel items have a parallax effect when they're scrolled.
- Default scrolling doesn't snap items to a layout grid. Only use it for the uncontained layout.
- Snap-scrolling aligns items to the layout grid after they're scrolled. Use it for multi-browse, hero and full-screen layouts.
- In full-screen layouts, items must snap to the edges of the container. Full-screen layouts must use snap-scrolling.
- Don't: avoid scrolling freely on full-screen carousels.

Morpheme: a theme fills the tokens in [Specs](specs.md#tokens).

## Adaptive layout

- As the carousel container grows, so does the number of items visible at a time.
- At compact breakpoints, a carousel can comfortably show up to three items at once.
- At larger breakpoints, more items are added and scale in size.
- Full-screen carousels only ever show one item at once.

In the multi-browse layout:

- On larger screens, more large and medium items are visible.
- At compact breakpoints, only show up to three carousel items if they have text. Show more only if the items are easy to understand and recognize.
- Avoid this layout if the items need lots of text or have complicated imagery.

Large and small items:

- When the large item's maximum width is narrow enough, more items can be shown at once. At compact breakpoints, this is only recommended for carousels with simple imagery.

## Reaching every item

On vertically scrolling pages, carousels require an accessible way to view all the items without horizontally scrolling. The requirement doesn't apply to full-screen carousels. See [Accessibility](accessibility.md#reaching-every-item).

Morpheme: the block draws a Show all button after the carousel, or an arrow icon button next to the carousel's `header`. Either opens a page with every item in a grid. See [Accessibility](accessibility.md#reaching-every-item).

## Read more

- [Carousel guidelines](https://m3.material.io/components/carousel/guidelines) in Material Design 3: usage, anatomy, scrolling and adaptive design.
- [Carousel accessibility](accessibility.md#reaching-every-item): the way to reach every item.
- [Carousel specs](specs.md#tokens): the tokens a theme fills.
- [Collections](../../develop/collections.md): how an `ItemList` becomes a carousel or cards.
