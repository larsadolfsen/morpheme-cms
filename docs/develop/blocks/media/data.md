# Media block

What the media block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | a card's, like `FilledCard`, a carousel's, like `MultiBrowseCarousel` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `columnSpan` | Number | No | How many grid columns each entry spans. A new block with several images has `2`, which gives 2 per row at compact and 4 at medium |
| `imageOpensIn` | Text | No | How a chosen image opens: `none`, `lightbox`, `gallery`, or `link`. Without it, the theme's default applies |
| `filterBy` | Text | No | `keywords` adds filter chips above the entries |
| `breakpoints` | Object | No | The changes from a breakpoint upward, like another `componentType` in a wider block |

The `type` column of the block's row is `ItemList`. See [Rows](../../../data/documents-and-ids.md#rows).

## Entries

Each entry is a `ListItem` whose `item` is a media record: an `ImageObject` for an image, a `VideoObject` for a video, and the record the media library keeps for any other file. Each use of an image has its own `description` as the alt text, or `decorative`, and can have a `caption` as the line under it, a `crop`, and a `focalPoint`. A video on YouTube or Vimeo has an `embedUrl`. See [Media](../../media.md).

## Example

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

## Dynamic

Every file tagged `team`, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "m6a4",
  "componentType": "FilledCard",
  "columnSpan": 2,
  "entryMode": "dynamic",
  "source": "site:media",
  "filter": {
    "match": "all",
    "rules": [
      {
        "field": "keywords",
        "comparison": "contains",
        "value": "team"
      }
    ]
  }
}
```

## What it reads

- Each media record: for an image `contentUrl`, `description`, `caption`, and `creditText`, and for a video `contentUrl` or `embedUrl`, `thumbnailUrl`, and `name`
- `site:media`, with a `filter` on `keywords`, or one media record by its `@id`
- The use's own `description` and `decorative`, and its `crop` and `focalPoint` when it has them

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- What a sound, a PDF, or another file shows
- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
