# Image block

The Image block shows one image from the media library, with its alt text and caption

- Inserted as **Image**, in the Media group
- An entries block with one entry, an `ImageObject`
- Drawn by the card component, so it changes into any other entries block
- More images in one block go on the layout grid with `columnSpan`

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries, with one entry. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Image**, in the Media group |
| Component | [Card](../../../components/card/overview.md) |
| `componentType` | a card's, like `FilledCard` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the card component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Image** for one picture in the text
2. Use [Gallery](../gallery/overview.md) for several images on the grid
3. Use [Carousel](../carousel/overview.md) when the images should scroll sideways

## Example

A image block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b2n5",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e5h8",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "@id": "m3q7z",
        "caption": "A morning at the old harbor."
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

None.

## Open questions

None.
