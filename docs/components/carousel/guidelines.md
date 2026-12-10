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

Each section says which section of the [Guidelines tab on m3.material.io](https://m3.material.io/components/carousel/guidelines) it comes from. A statement marked Morpheme is Morpheme's own, not the tab's.

## For writers

From **Usage** and **Anatomy**:

- Carousel items emphasize visuals, but can also contain brief text that adapts to the item size.
- Item text is optional and should be brief. If the items need a lot of text, consider the uncontained layout or a series of cards.
- Text should always be understandable at each size. Consider brief labels on smaller items.
- Avoid exceeding two lines of text in carousel items at compact breakpoints unless the background is simple, like a single color (the tab's Caution callout).
- Do (callout): "Set the large carousel item size to ensure the images and text are easy to read and recognize".
- Don't (callout): "Avoid setting carousel items so small that the image isn't recognizable".
- Carousel items must be fully visible on-screen, except in the uncontained layout.

Morpheme:

- Give every item an `image`. A carousel is primarily visual, per the Overview tab.
- Keep the `name` and `description` short. The tab's examples show a large item with its full title and label text, a medium item hiding the title text and a small item abbreviating the label text, so a short text is the one that fits at every size.
- A collection is one `ItemList` block. See [Collections](../../develop/collections.md). Switch the `view` to `cards` when each item needs more text. The data stays.

## Choosing a layout

The Usage section prints this table of layouts and what each is best used for. Morpheme: the theme chooses the layout, and a writer doesn't, because the stored data has no field for it.

| Layout | Best used for |
| :--- | :--- |
| [Multi-browse](multi-browse.md) | Browsing many visual items at once (like photos), dynamic designs |
| [Uncontained](uncontained.md) | Highly-customized or text-heavy carousels, stacked imaged and text, traditional carousel behavior |
| [Hero](hero.md) | Spotlighting very large visual items (like a movie or featured app) |
| [Center-aligned hero](center-aligned-hero.md) | Centered, large visual items |
| [Full-screen](full-screen.md) | Vertically-scrolling video or image feeds, immersive experiences |

The tab says "All of these layouts can be centered, though center-aligned hero is the most common centered carousel." The [uncontained multi-aspect ratio](uncontained-multi-aspect-ratio.md) layout has its own section on the tab and no row in this table.

## For theme makers

From **Usage**, "Carousels can scroll in two ways":

- Default: standard scrolling. Recommended for uncontained layouts.
- Snap-scrolling: scrolled items snap to the carousel's layout. Recommended for multi-browse, hero and full-screen layouts.

From **Behavior**, "Scrolling":

- Carousel items have a parallax effect when they're scrolled.
- Default scrolling doesn't snap items to a layout grid. Only use it for the uncontained layout.
- Snap-scrolling aligns items to the layout grid after they're scrolled. Use it for multi-browse, hero and full-screen layouts.
- In full-screen layouts, items must snap to the edges of the container. Full-screen layouts must use snap-scrolling.
- Don't (callout): "Avoid scrolling freely on full-screen carousels".

Morpheme: a theme picks one layout for every carousel on the site, and fills the tokens in [Specs](specs.md#tokens).

## Adaptive layout

From **Adaptive design**:

- As the carousel container grows, so does the number of items visible at a time.
- At compact breakpoints, a carousel can comfortably show up to three items at once.
- At larger breakpoints, more items are added and scale in size.
- Full-screen carousels only ever show one item at once.

From the Multi-browse section:

- On larger screens, more large and medium items are visible.
- At compact breakpoints, only show up to three carousel items if they have text. Show more only if the items are easy to understand and recognize (the tab's Caution callout).
- Avoid this layout if the items need lots of text or have complicated imagery.

From the Anatomy section, "Large item" and "Small item":

- When the large item's maximum width is narrow enough, more items can be shown at once. At compact breakpoints, this is only recommended for carousels with simple imagery.

## Reaching every item

From **Usage**, "Accessibility requirements on scrolling pages": on vertically scrolling pages, carousels require an accessible way to view all the items without horizontally scrolling. The requirement doesn't apply to full-screen carousels. See [Accessibility](accessibility.md#reaching-every-item).

Morpheme: give the `ItemList` a `url`, such as the page that lists every item, on pages that scroll vertically. The base theme draws a "Show all" link to it.
