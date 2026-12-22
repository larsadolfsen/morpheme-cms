# Video block

The Video block plays a video from a file, YouTube, or Vimeo, and loads no outside code before it plays

- Inserted as **Video**, in the Media group
- An entries block with one entry, a `VideoObject`
- A video on YouTube or Vimeo has an `embedUrl` and loads its player only when a visitor presses play
- Drawn by the card component, so it changes into any other entries block

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries, with one entry. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Video**, in the Media group |
| Component | [Card](../../../components/card/overview.md) |
| `componentType` | a card's, like `FilledCard` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the card component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Video** for one video in the text
2. Use [Carousel](../carousel/overview.md) for several videos or images that scroll sideways

## Example

A video block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b6v1",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "v1a1",
      "position": 1,
      "item": {
        "@type": "VideoObject",
        "@id": "v5n2",
        "name": "How we bake the bread",
        "embedUrl": "https://www.youtube.com/embed/abc123",
        "thumbnailUrl": {
          "@id": "m4t7"
        }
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
