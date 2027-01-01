# Carousel block

The Carousel block shows the entries of an ItemList in a row that scrolls sideways, in six layouts

- Inserted as **Carousel**, in the Cards group
- An entries block with six layouts, each its own `componentType`
- Changes into any other entries block without losing an entry
- Settings: `imageOpensIn` and `breakpoints`
- Dynamic: shows posts, products, or any content type

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Carousel**, in the Cards group |
| Component | [Carousel](../../../components/carousel/overview.md) |
| `componentType` | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the carousel component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Carousel** when the entries are mostly images and the row scrolls
2. Use [Cards](../cards/overview.md) when each entry needs a headline and text of its own
3. Use [Media](../media/overview.md) for a picture or a video in the text, or for files without a headline of their own

## Example

A carousel block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b3c8",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1d2",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Harbor",
        "image": {
          "@id": "m1fa",
          "description": "Fishing boats in the old harbor"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2d5",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Market",
        "image": {
          "@id": "m2kb",
          "description": "Stalls on the market square"
        }
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Carousel](../../../components/carousel/overview.md), for how the component looks and when to use it
- [Data model](../../../data/overview.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
