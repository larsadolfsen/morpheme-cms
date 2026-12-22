# Gallery block

What the gallery block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | a card's, like `FilledCard` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `columnSpan` | Number | No | How many grid columns each image spans. A new gallery has `2`, which gives 2 per row at compact and 4 at medium |
| `imageOpensIn` | Text | No | `none`, `lightbox`, `gallery`, or `link`. Without it, the theme's default applies |
| `filterBy` | Text | No | `keywords` adds filter chips above the images |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` whose `item` is an `ImageObject`, with its `description` as the alt text and `caption` as the line under the image. See [Gallery](../../../components/card/data.md#gallery) in the Card data tab.

## Example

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

## Dynamic

Every photo tagged `team`, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "g7q6",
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

- Each image's media record: `contentUrl`, `description`, `caption`, and `keywords`
- `site:media`, with a `filter` on `keywords`, or the images a writer picked

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
