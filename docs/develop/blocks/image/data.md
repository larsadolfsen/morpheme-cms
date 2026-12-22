# Image block

What the image block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | a card's, like `FilledCard` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The one entry |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `columnSpan` | Number | No | How many grid columns the image is wide |
| `imageOpensIn` | Text | No | How the image opens: `none`, `lightbox`, `gallery`, or `link` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

The one entry is a `ListItem` whose `item` is an `ImageObject` that refers to its media record by `@id`. Its `caption` is the line under the image, and its `description` is the alt text. A use can set `decorative` or a `focalPoint` of its own. See [Media](../../media.md).

## Example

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

## Dynamic

The same image, read from its media record, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b2n6",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": {
    "@id": "m3q7z"
  }
}
```

## What it reads

- One media record: `contentUrl`, `description` as the alt text, `name` or `caption` as the caption, and `creditText`
- The use's own `decorative` and `focalPoint`, when the use needs different ones

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
