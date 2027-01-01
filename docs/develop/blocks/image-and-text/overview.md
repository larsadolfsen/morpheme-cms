# Image and text block

The Image and text block shows an image or a video with text beside it or below it, right on the page

- Inserted as **Image and text**, in the Cards group
- Drawn as a [plain card](../../../components/card/plain.md), without a border, a background, or a shadow
- The image goes on the left, on the right, or on top
- An entries block: it changes into cards or a list without losing an entry
- Settings: `mediaPlacement`, `supportingTextLines`, `moreText`, `columnSpan`, `imageOpensIn`
- Dynamic: shows a post, a product, or any content type

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Image and text**, in the Cards group |
| Component | [Card](../../../components/card/overview.md), in its plain variant |
| `componentType` | `PlainCard`, and no other |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

A new block has one entry, with its image on the left. In a window below the expanded breakpoint the image is always on top.

## When to use it

1. Use **Image and text** to explain one thing with a picture, or to show a few pictures with text below them
2. Use [Cards](../cards/overview.md) when each entry needs a frame that sets it apart from the page
3. Use [Media](../media/overview.md) when the entries are only images, videos, or other files

## Change it into another block

- **Into Cards:** the entries get a frame, as outlined cards. The image stays where it was
- **Back again:** the entries are plain again, with everything they had
- **Into any other entries block:** it keeps `mediaPlacement` without showing it, so it comes back too

## Example

An image and text block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b6h2",
  "componentType": "PlainCard",
  "mediaPlacement": "Leading",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e3n8",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Baked every morning",
        "description": "We start at four, so the bread is warm when you come in.",
        "image": {
          "@id": "m3q7z",
          "description": "Six loaves cooling on a wooden shelf"
        },
        "potentialAction": [
          {
            "@id": "a4t6",
            "name": "See our bread",
            "target": "/bread/",
            "componentType": "FilledButton"
          }
        ]
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Plain card](../../../components/card/plain.md), for how it looks and the tokens a theme sets
- [Data model](../../../data/overview.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

None.
