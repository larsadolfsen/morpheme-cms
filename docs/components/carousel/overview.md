# Carousel

A carousel shows each entry of an `ItemList` as an item in one scrolling row, in one of six layouts

- Use a carousel for items that people browse sideways, like photos or features
- Six variants: multi-browse, uncontained, uncontained multi-aspect ratio, hero, center-aligned hero, full-screen
- Every carousel reads the same entry data, so you can switch variants without losing content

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

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../data/reading-and-saving.md#saving).

## When to use a carousel

1. Use a carousel for a row of items that people browse by scrolling sideways
2. Use a [list](../list/overview.md) or a [card](../card/overview.md) grid when every item should be visible at once
3. Use a hero carousel for a few large items, and a multi-browse carousel for many small ones

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | One scrolling row of items |
| Item media | `image`, `video`, or `icon` and `iconColor` | The item. An image always fills its item |
| Label | `name` | The brief text |
| Subhead and text | `disambiguatingDescription`, `description` | Shown on an uncontained card |
| Link | `url` | The whole item is a link |
| Show all | None | A button after the carousel that opens every item in a grid |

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
          "@id": "m1fa",
          "description": "A runner crossing a finish line"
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
          "@id": "m2sa",
          "description": "A padlock on a wooden door"
        },
        "url": "/security/"
      }
    }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`
- [Card](../card/overview.md), for items with more text
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/carousel/overview), [Specs](https://m3.material.io/components/carousel/specs), [Guidelines](https://m3.material.io/components/carousel/guidelines), and [Accessibility](https://m3.material.io/components/carousel/accessibility) of carousels in Material 3

## What's missing

None.

## Open questions

None.
