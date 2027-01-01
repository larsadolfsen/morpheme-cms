# Cards block

The Cards block shows each entry of an ItemList as a card, with its media, text, and actions

- Inserted as **Cards**, in the Cards group
- An entries block: three looks, elevated, filled, and outlined
- Changes into any other entries block without losing an entry
- Settings: `supportingTextLines`, `cardMedia`, `mediaPlacement`, `moreText`, `columnSpan`, `imageOpensIn`
- Dynamic: shows posts, products, or any content type

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Cards**, in the Cards group |
| Component | [Card](../../../components/card/overview.md) |
| `componentType` | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the card component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Cards** when each entry has its own subject and a few parts, like an image, a headline, and a button
2. Use [List](../list/overview.md) for short rows people scan, or [Table](../table/overview.md) for values people compare
3. Use [Image and text](../image-and-text/overview.md) for an image and text without a frame
4. Use [Media](../media/overview.md) when the entries are only images, videos, or other files

## Example

A cards block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "supportingTextLines": 2,
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages open in a moment.",
        "image": {
          "@id": "m1fa",
          "description": "A runner crossing a finish line"
        },
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "icon": "shield",
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "Built to keep your content safe."
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Card](../../../components/card/overview.md), for how the component looks and when to use it
- [Data model](../../../data/overview.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
