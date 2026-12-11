# Carousel

A carousel shows items as a row of mostly visual items that scroll on and off the screen, drawn from an `ItemList` block with `view: carousel`.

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
```

## What it is

A carousel:

- Shows a collection of items that can be scrolled on and off the screen.
- Contains visual items like images or video, along with optional label text.
- Has six layouts: multi-browse, uncontained, uncontained multi-aspect ratio, hero, center-aligned hero and full-screen. Layouts can be start-aligned or center-aligned.
- Gives item visuals a parallax effect when scrolled.
- Changes the size of items as they move through the carousel, and can show items of various sizes.

Material 3 lists the web implementation as "Unavailable". Morpheme draws the carousel itself.

Updates: in November 2025 Material 3 added a new carousel layout, uncontained multi-aspect ratio.

## When to use it

Carousels display a scrollable list of items. Carousel items emphasize visuals, but can also contain brief text that adapts to the item size.

- Use a carousel for visual items, such as photos, and keep the text short.
- If the items need a lot of text, consider the uncontained layout, which can show more information, or use a series of [cards](../card/overview.md).

See [Guidelines](guidelines.md) and [Collections](../../develop/collections.md#views).

## Which views draw it

| `view` | Component |
| :--- | :--- |
| `carousel` | Carousel |

The other views of an `ItemList` draw other components, so a collection can change its look without changing its data. See [Collections](../../develop/collections.md#views).

## What it reads

The `carousel` view reads the fields every item shares. See [Data](../../develop/data.md) and [Collections](../../develop/collections.md#items).

| Item field | Drawn as |
| :--- | :--- |
| `image` | the item's visual |
| `name` | the item's title (inferred) |
| `description` | the item's label text (inferred) |
| `url` | the item links to this address |

The `ItemList`'s own `name` and `url` are explained in [The list itself](../../develop/collections.md#the-list-itself). How each field maps to a part of the item is in [Specs](specs.md#what-it-reads).

## Layouts

The carousel has no variants of its own. Its card items take the three card variants. See [Card](../card/overview.md#variants). The carousel has six layouts, and each has its own measurements. Each layout has a page in this order, which is Material 3's order.

| Layout | Page | Best used for |
| :--- | :--- | :--- |
| Multi-browse | [Multi-browse](multi-browse.md) | Browsing many visual items at once (like photos), dynamic designs |
| Uncontained | [Uncontained](uncontained.md) | Highly-customized or text-heavy carousels, stacked imaged and text, traditional carousel behavior |
| Uncontained multi-aspect ratio | [Uncontained multi-aspect ratio](uncontained-multi-aspect-ratio.md) | It has no "best used for" row. Only use this carousel layout if the items have various widths. |
| Hero | [Hero](hero.md) | Spotlighting very large visual items (like a movie or featured app) |
| Center-aligned hero | [Center-aligned hero](center-aligned-hero.md) | Centered, large visual items |
| Full-screen | [Full-screen](full-screen.md) | Vertically-scrolling video or image feeds, immersive experiences |

Morpheme: the stored `variant` is the layout: `multi-browse`, `uncontained`, `uncontained-multi-aspect-ratio`, `hero`, `center-aligned-hero` or `full-screen`. A carousel with no `variant` is multi-browse.

## Read next

- [Specs](specs.md): anatomy, states, tokens and the fields a carousel reads.
- [Guidelines](guidelines.md): which layout to use, and how a carousel adapts to the screen.
- [Accessibility](accessibility.md): keyboard, labels, the way to reach every item and reduced motion.

## Read more

- [Carousel overview](https://m3.material.io/components/carousel/overview) in Material Design 3: what a carousel is and its six layouts.
- [Carousel guidelines](https://m3.material.io/components/carousel/guidelines) in Material Design 3: when to use each layout.
- [Cards](../card/overview.md): the component for items that need a lot of text.
- [Collections](../../develop/collections.md#views): how the `view` of an `ItemList` picks the component.
- [Data](../../develop/data.md): the fields every item shares.

## Notes

- The documented `variant` is the layout. The code stores it as `layout` (`multi-browse`, `uncontained`, `hero`, `full-screen`), with `multiAspectRatio` and `centerAligned` as separate settings (`src/standard/carousel/index.tsx:46,62,70`, `src/standard/carousel/view.ts:23-44`). The code stores the variant of the card items as `design` and `color` (`index.tsx:82,95`).
