# Carousel

A carousel shows each entry of an `ItemList` as an item in one scrolling row, in one of six layouts.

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

Code and AI add one by saving a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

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

- The carousel is a region with the `carousel` role description and a name. Tab places focus on the first item, then Tab or the arrow keys move between items. The up and down arrow keys leave the carousel
- An item with a `url` is a native link. Enter follows it
- A Show all button after the carousel opens a page with every item in a grid, so people reach every item without scrolling sideways. When the block has a header, an arrow icon button next to it does the same. Both are native `button` elements
- With reduced motion on, items don't change size as they scroll and have no parallax
- The base theme meets WCAG 2.2 AA for the item text and the focus indicator. A theme must keep that contrast, a visible focus indicator on every item with a `url`, and the DOM order as the reading order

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

- The code stores the layout as `layout`, with `multi-browse`, `uncontained`, `hero`, or `full-screen`, and `multiAspectRatio` and `centerAligned` as separate settings, not as `componentType` (`src/standard/carousel/index.tsx:46,62,70`, `src/standard/carousel/view.ts:23-44`)
- The code stores the card items' variant as `design` and their color as `color` on the block (`src/standard/carousel/index.tsx:82,95`)
- The code stores the header as a block setting, `header` (`src/standard/carousel/index.tsx:79`). In the data model, a block stores no heading: the header is the page's text right above the carousel
- The Show all button doesn't open the `ItemList`'s `url`. A script opens a page of all items instead (`theme/blocks/carousel/View.tsx:247-251`, `theme/blocks/carousel/script.ts:62-65`)
- The code labels the carousel with `aria-label` from its `header`. In the data model, the carousel is named by the heading right above it, with `aria-labelledby`
