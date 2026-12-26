# Expandable list

What an expandable list stores and reads: its names, values, and fields

## Block and entries

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Block | Text | Yes | `ItemList` |
| `@type` | Block | Text | Yes | `ItemList` |
| `@id` | Block | ID | Yes | A short ID from the editor, like `b4m9`. Never changes. The `id` column |
| `componentType` | Block | Text | Yes | `StandardExpandableList` or `SegmentedExpandableList` |
| `itemListElement` | Block | List of `ListItem` | One of this or `source` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` |
| `listMedia` | Block | Text | No | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail |
| `numberOfItemsShown` | Block | Number | No | How many entries show before the **Show more** button, like `3` |
| `singleOpen` | Block | Boolean | No | `true` when only one row is open at a time, the default. `false` lets any number of rows be open |
| `columnSpan` | Block | Number | No | How many grid columns each row is wide. Without it, the full width |
| `breakpoints` | Block | Object | No | The changes from a breakpoint upward, like `listMedia` or `numberOfItemsShown` for larger windows |
| `source` | Block | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` |
| `numberOfItems` | Block | Number | No | How many entries the site reads from `source`, like `3` |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `bolt` |
| `iconColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary` |
| `containerColor` | `ListItem` | Text | No | A container color from [Color pairs](../../data/entries-and-item-types.md#color-pairs), like `tertiary-container` |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Question` for a question with its answer in `description` |
| `name` | `item` | Text | Yes | The label text, as plain text |
| `disambiguatingDescription` | `item` | Text | No | The overline, one short line |
| `description` | `item` | Text | No | The text that opens, as plain text |
| `image` | `item` | Reference | No | A reference to a media record, like `{ "@id": "m3q7z" }` |
| `video` | `item` | `VideoObject` | No | A `VideoObject` |
| `url` | `item` | Path | No | A path, like `/pricing/` |
| `potentialAction` | `item` | List of actions | No | The buttons, each with `name`, `target`, and a button `componentType` |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg), [ItemList](https://schema.org/ItemList), and [ListItem](https://schema.org/ListItem).

## Example

A `StandardExpandableList` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Question",
        "name": "Can I use my own domain?",
        "description": "Yes. Add it in the site's settings and point its DNS to Morpheme."
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Question",
        "name": "Is there a free plan?",
        "description": "Yes. One site with a Morpheme address is free.",
        "url": "/pricing/"
      }
    }
  ]
}
```

## Fields

An expandable list reads the entry's `ListItem` and its `item`, as [Data model](../../data/overview.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon`, `iconColor` | `ListItem` | The leading icon |
| `image` | `item` | The leading avatar or leading image, as the block says |
| `video` | `item` | The leading media |
| `disambiguatingDescription` | `item` | The overline |
| `name` | `item` | The label text, in the `summary` |
| `description` | `item` | The text that opens |
| `url` | `item` | A Read more button in the part that opens |
| `potentialAction` | `item` | The buttons, in the part that opens |
| `containerColor` | `ListItem` | The row's container color. The text and icons take the matching content color |

An expandable list keeps the `item`'s price and doesn't show it. The block's `numberOfItemsShown` sets how many rows show at first, and `listMedia` what leads a row with an image. `breakpoints` can change both. When the block's `singleOpen` is `true`, opening a row closes the one that was open. It's the same at every breakpoint.

Rows sit on the grid. Without `columnSpan`, a row is the full width. See [Grid](../../foundations/layout/grids-spacing/grids.md#column-span).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `Question`

## What's missing

None.

## Open questions

None.
