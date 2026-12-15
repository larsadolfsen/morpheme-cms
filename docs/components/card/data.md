# Card

What a card stores and reads: its names, values, and fields

A card block is one `ItemList` document. This page lists every name it stores and the fields a card reads.

## Block

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `ElevatedCard`, `FilledCard`, or `OutlinedCard` |
| `itemListElement` | List of `ListItem` | One of this or `source` | The entries, in order |
| `source` | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/` |
| `numberOfItems` | Number | No | How many entries the site reads from `source`, like `3` |
| `cardMedia` | Text | No | `Thumbnail`, a small avatar, or `Image`, the full image |
| `moreText` | Text | No | The label of the text button that opens each card's `url`, like `Read more` |
| `columnSpan` | Number | No | How many grid columns each card spans. The default is `4` |
| `breakpoints` | Object | No | What changes from a breakpoint up, like `{ "expanded": { "cardMedia": "Image" } }` |

The `type` column of the block's row is `ItemList`. See [Rows](../../foundations/data-model.md#rows) and [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg).

## Entry

Every entry is a `ListItem` with an `item` that holds its content.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `@type` | `ListItem` | Text | Yes | `ListItem` |
| `@id` | `ListItem` | ID | Yes | A short ID, like `e1a7` |
| `position` | `ListItem` | Number | Yes | The entry's place in the list, starting at `1` |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `shield` |
| `iconColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary` |
| `containerColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary-container` |
| `divider` | `ListItem` | Boolean | No | A line above the entry's buttons |
| `name` | `item` | Text | See below | The headline, as plain text |
| `disambiguatingDescription` | `item` | Text | No | The subhead, one short line |
| `description` | `item` | Text | No | The supporting text, as plain text |
| `image` | `item` | Reference | See below | A reference to a media record, like `{ "@id": "m1fa" }` |
| `video` | `item` | `VideoObject` | See below | The video |
| `url` | `item` | Path | No | A path, like `/speed/` |
| `potentialAction` | `item` | List of actions | No | The buttons, each with `name`, `target`, and a button `componentType` |

An `item` needs at least one of `name`, `image`, or `video`.

## Example

An outlined card block with two entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "image": {
          "@id": "m1fa"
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
        "description": "There's no plugin to attack."
      }
    }
  ]
}
```

## Fields

A card reads the entry's `ListItem` and its `item`. See [Data model](../../foundations/data-model.md).

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The headline |
| `disambiguatingDescription` | `item` | The subhead |
| `description` | `item` | The supporting text |
| `image` | `item` | The media: a thumbnail or the full image, as the block's `cardMedia` says. See [Breakpoints](../../foundations/layout.md#breakpoints) |
| `video` | `item` | The media |
| `icon`, `iconColor` | `ListItem` | The media: a Material Symbols icon in its color role |
| `url` | `item` | The whole card links to it |
| `moreText` | `ItemList` | The label of the text button that opens the `url`. With it, the card isn't a link |
| `potentialAction` | `item` | The buttons in the action area, when the card has no `url` |
| `divider` | `ListItem` | A line above the buttons |
| `containerColor` | `ListItem` | The card's container color. Text and icons take the matching content color |

A card never drops data it doesn't show:

- It keeps the `item`'s price without showing it
- A card with a `url` keeps its buttons without showing them, because the whole card is one link
- In a block with `moreText`, a card with a `url` shows a text button with that label

### Cards on the grid

Cards sit on the grid. By default a card spans 4 columns: one card per row on a compact window, two on a medium window, and three on an expanded window or wider.

A card whose `item` has only an `image` or a `video` shows only its media. Set `columnSpan` to place it in the layout grid. See [Grid](../../foundations/layout.md#grid).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Saving](../../develop/data.md#saving), for how a block is saved
- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org, for the types behind a block and its entries

## What's missing

None.

## Open questions

None.
