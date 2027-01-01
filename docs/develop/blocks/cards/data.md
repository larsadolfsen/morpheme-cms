# Cards block

What the cards block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `supportingTextLines` | Number | No | How many lines of supporting text a card shows, `1`, `2`, or `3`. The default is `2` |
| `cardMedia` | Text | No | `Thumbnail`, a small avatar, or `Image`, the full image |
| `mediaPlacement` | Text | No | Where a card's image or video sits: `Top`, `Leading`, or `Trailing`. Without it, `Top`. See [Media at the side](../../../components/card/data.md#media-at-the-side) |
| `moreText` | Text | No | The label of the text button that opens each card's `url` or detail view, like `Read more` |
| `columnSpan` | Number | No | How many grid columns each card spans. The default is `4` |
| `imageOpensIn` | Text | No | How a card's image opens: `none`, `lightbox`, `gallery`, or `link`. Without it, the theme's default applies |
| `breakpoints` | Object | No | What changes from a breakpoint up, like `{ "expanded": { "cardMedia": "Image" } }` |

The `type` column of the block's row is `ItemList`. See [Rows](../../../data/documents-and-ids.md#rows).

## Entries

Each entry is a `ListItem` with an `item`, as the [Card data](../../../components/card/data.md#entry) tab lists.

## Example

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

## Dynamic

The three newest posts as filled cards, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b7r2",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

## What it reads

- Each entry's own fields, as the [Card data](../../../components/card/data.md#fields) tab lists them
- A content type, a collection, or a `page:` or `site:` source. See [Sources that read the page or the frontend](../../blocks.md#sources-that-read-the-page-or-the-site)

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
