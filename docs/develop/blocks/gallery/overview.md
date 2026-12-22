# Gallery block

The Gallery block shows images on the grid, and opens each one full size

- Inserted as **Gallery**, in the Content group
- A card block of `ImageObject` entries, with `columnSpan` set to `2`
- `imageOpensIn` says how a chosen image opens
- Changes into any other entries block, like a carousel, and back without losing an image
- Dynamic: every image with a tag, so the gallery stays current

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Gallery**, in the Content group |
| Component | [Card](../../../components/card/overview.md) |
| `componentType` | a card's, like `FilledCard` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the card component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Gallery** for several images that people look at together
2. Use [Image](../image/overview.md) for one picture in the text
3. Use [Carousel](../carousel/overview.md) when the row should scroll sideways
4. A row of customer logos is a gallery with `imageOpensIn` set to `link`

## Example

A gallery block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "g7q2",
  "componentType": "FilledCard",
  "columnSpan": 2,
  "imageOpensIn": "lightbox",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "g7q3",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "@id": "m2k4",
        "caption": "The harbor at dawn",
        "keywords": [
          "harbor"
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "g7q5",
      "position": 2,
      "item": {
        "@type": "ImageObject",
        "@id": "m2k8",
        "caption": "The market square",
        "keywords": [
          "market"
        ]
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Card](../../../components/card/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
