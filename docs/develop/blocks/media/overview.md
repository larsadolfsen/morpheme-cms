# Media block

The Media block shows images, videos, and other files from the media library, in the layout you choose

- Inserted as **Media**, with the Material Symbols icon `image`, in the Media group and on the block in the page editor
- One block for images, videos, and any file: there is no separate Image, Video, or Gallery block
- An entries block with one or more entries, each a media record
- How several show is a layout: cards on the grid with `columnSpan`, or a carousel
- Edited inline in the page editor, like every block
- The insert menu search matches a block's name and hint, and the Media hint names images and videos
- Dynamic: every file with a tag, so the block stays current

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Media**, in the Media group |
| Component | [Card](../../../components/card/overview.md) |
| `componentType` | a card's, like `FilledCard`, a carousel's, like `MultiBrowseCarousel` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the card component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Media** for a picture, a video, or any file in the text, and for several of them together
2. Use [Cards](../cards/overview.md) when each entry has its own headline and text rather than being a file
3. Use [List](../list/overview.md) when each entry is a short row of text

## Example

A media block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "m6a1",
  "componentType": "FilledCard",
  "columnSpan": 2,
  "imageOpensIn": "lightbox",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "m6a2",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "@id": "m2k4",
        "description": "Fishing boats in the old harbor",
        "caption": "The harbor at dawn",
        "keywords": [
          "harbor"
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "m6a3",
      "position": 2,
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
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Card](../../../components/card/overview.md), for how the component looks and when to use it
- [Data model](../../../data/overview.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- What a sound, a PDF, or another file shows
- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
