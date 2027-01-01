# Image and text block

What the image and text block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b6h2`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `PlainCard`. It's what tells this block from a Cards block |
| `mediaPlacement` | Text | No | Where the image or video sits: `Top`, `Leading`, or `Trailing`. Without it, `Top`. A new block has `Leading`. See [Media at the side](../../../components/card/data.md#media-at-the-side) |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `1` |
| `supportingTextLines` | Number | No | How many lines of supporting text show, `1`, `2`, or `3`. Without it, all of them |
| `moreText` | Text | No | The label of the text button that opens each entry's `url` or detail view, like `Read more` |
| `columnSpan` | Number | No | How many grid columns each entry spans. The default is the full width |
| `imageOpensIn` | Text | No | How an image opens: `none`, `lightbox`, `gallery`, or `link`. Without it, the theme's default applies |
| `breakpoints` | Object | No | What changes from a breakpoint up, like `{ "large": { "mediaPlacement": "Trailing" } }` |

The `type` column of the block's row is `ItemList`. See [Rows](../../../data/documents-and-ids.md#rows).

## Entries

Each entry is a `ListItem` with an `item`, as the [Card data](../../../components/card/data.md#entry) tab lists. These are the parts this block shows:

| Part | Field |
| :--- | :--- |
| Image or video | `image` or `video` |
| Headline | `name` |
| Subhead | `disambiguatingDescription` |
| Text | `description`, as plain text |
| Link | `url` |
| Buttons | `potentialAction`, when the entry has no `url` |

An image always shows in full, so the block has no `cardMedia`.

## Example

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

## Dynamic

The newest post, with its image on the right, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b8k4",
  "componentType": "PlainCard",
  "mediaPlacement": "Trailing",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 1,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
