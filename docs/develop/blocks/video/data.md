# Video block

What the video block stores and reads: its names, values, and fields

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
| `columnSpan` | Number | No | How many grid columns the video is wide |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

The one entry is a `ListItem` whose `item` is a `VideoObject`, as [Media](../../media.md#every-video-is-a-videoobject) lists it.

## Example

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

## Dynamic

The same video, read from its media record, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b6v2",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": {
    "@id": "v5n2"
  }
}
```

## What it reads

- One media record: `contentUrl` or `embedUrl`, `thumbnailUrl`, `name` as the caption, and `description`
- Without a thumbnail, the service's own still image

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
