# Carousel

A carousel shows each entry of an `ItemList` as an item in one scrolling row, in one of six layouts.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b4m9`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, or `FullScreenCarousel` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `url` | A path to a page with all the entries | schema.org, [Thing](https://schema.org/Thing) |
| `breakpoints` | The changes from a breakpoint upward, like another `componentType` on wider screens | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `bolt` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `containerColor` | On the `ListItem`: a Material 3 color role, like `tertiary-container` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the brief text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: the subhead, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: the supporting text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m1fa" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `url` | On the `item`: a path, like `/speed/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-carousel` |
| Variant classes | Multi-browse carousel: `mo-is-contained mo-is-multi-browse`<br>Uncontained carousel: none<br>Uncontained multi-aspect ratio carousel: `mo-is-multi-aspect`<br>Hero carousel: `mo-is-contained mo-is-hero`<br>Center-aligned hero carousel: `mo-is-contained mo-is-hero mo-carousel__center`<br>Full-screen carousel: `mo-is-contained mo-is-full-screen` |
| Tokens | `--mo-comp-carousel-item-*` |

## Example

A `MultiBrowseCarousel` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "image": {
          "@id": "m1fa"
        },
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "There's no plugin to attack.",
        "image": {
          "@id": "m2sa"
        },
        "url": "/security/"
      }
    }
  ]
}
```

## Variants

A carousel's variants are called layouts.

| Variant | `componentType` |
| :--- | :--- |
| [Multi-browse carousel](multi-browse.md) | `MultiBrowseCarousel` |
| [Uncontained carousel](uncontained.md) | `UncontainedCarousel` |
| [Uncontained multi-aspect ratio carousel](uncontained-multi-aspect-ratio.md) | `UncontainedMultiAspectRatioCarousel` |
| [Hero carousel](hero.md) | `HeroCarousel` |
| [Center-aligned hero carousel](center-aligned-hero.md) | `CenterAlignedHeroCarousel` |
| [Full-screen carousel](full-screen.md) | `FullScreenCarousel` |

## Add a carousel

1. In the editor, open the insert menu and choose **Carousel**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Markup

The carousel is a region with a name. Its items are a `ul`, each item a slide, and an item with a `url` is an `a`. The markup leaves out the images and the Show all button's content:

```html
<div class="mo-carousel mo-is-contained" role="region" aria-roledescription="carousel" aria-label="Features">
  <ul class="mo-carousel__items" aria-label="Features">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 2">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/speed/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Fast</span>
            <span class="mo-block-carousel__item-text">Pages are served from the edge.</span>
          </span>
        </a>
      </div>
    </li>
  </ul>
</div>
<div class="mo-block-carousel__show-all">…</div>
```

Each layout page has the full markup and the tokens a theme fills.

## Fields

A carousel reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes. "Card" means only an item the carousel draws as a card, in the uncontained layouts.

| Field | On | Shown as |
| :--- | :--- | :--- |
| `image`, `video` | `item` | The item |
| `icon`, `iconColor` | `ListItem` | The item's media |
| `image` as an avatar | `item` | A thumbnail, or the full item, as the block says |
| `name` | `item` | The brief text |
| `disambiguatingDescription` | `item` | The subhead, on a card |
| `description` | `item` | The supporting text, on a card |
| `url` | `item` | The whole item is a link to it |
| `potentialAction` | `item` | The action area, on a card without a `url` |
| `containerColor` | `ListItem` | The card's container color. The text and icons take the matching content color |

A carousel keeps the `item`'s price and doesn't show it. The block stores no name: the carousel's accessible name is the heading right above it, with `aria-labelledby`.

A carousel scrolls its items in one row and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout.md#grid).

## Accessibility

- The carousel is a region with the `carousel` role description and a name. Tab places focus on the first item, then Tab or the arrow keys move between items. The up and down arrow keys leave the carousel.
- An item with a `url` is a native link. Enter follows it.
- A Show all button after the carousel opens a page with every item in a grid, so people reach every item without scrolling sideways. Both are native `button` elements.
- With reduced motion on, items don't change size as they scroll and have no parallax.
- The base theme meets WCAG 2.2 AA for the item text and the focus indicator. If you make a theme, keep that contrast, a visible focus indicator on every item with a `url`, and the DOM order as the reading order.

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| Space or Enter activates the focused carousel item ([Accessibility](https://m3.material.io/components/carousel/accessibility), Keyboard navigation) | Enter follows an item's link, and Space scrolls the page | An item with a `url` is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Card](../card/overview.md), for items with more text
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/carousel/overview), [Specs](https://m3.material.io/components/carousel/specs), [Guidelines](https://m3.material.io/components/carousel/guidelines), and [Accessibility](https://m3.material.io/components/carousel/accessibility) of carousels in Material 3

## Notes

- The code stores the layout as `layout`, with `multi-browse`, `uncontained`, `hero`, or `full-screen`, and `multiAspectRatio` and `centerAligned` as separate settings, not as `componentType` (`src/standard/carousel/index.tsx:46,62,70`, `src/standard/carousel/view.ts:23-44`).
- The code stores the card items' variant as `design` and their color as `color` on the block (`src/standard/carousel/index.tsx:82,95`).
- The code stores the header as a block setting, `header` (`src/standard/carousel/index.tsx:79`). In the data model, a block stores no heading: the header is the page's text right above the carousel.
- The Show all button doesn't open the `ItemList`'s `url`. A script opens a page of all items instead (`theme/blocks/carousel/View.tsx:247-251`, `theme/blocks/carousel/script.ts:62-65`).
- The code labels the carousel with `aria-label` from its `header`. In the data model, the carousel is named by the heading right above it, with `aria-labelledby`.

## Open questions

These aren't decided yet:

- Which block field says whether a carousel shows an `image` as a thumbnail or as the full item. `cardMedia` is only for a card.
