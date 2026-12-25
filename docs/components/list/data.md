# List

What a list stores and reads: its names, values, and fields

## Block and entries

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Block | Text | Yes | `ItemList` |
| `@type` | Block | Text | Yes | `ItemList` |
| `@id` | Block | ID | Yes | A short ID from the editor, like `b7k3`. Never changes. The `id` column |
| `componentType` | Block | Text | Yes | `StandardList` or `SegmentedList` |
| `itemListElement` | Block | List of `ListItem` | One of this or `source` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` |
| `supportingTextLines` | Block | Number | No | How many lines of supporting text a row shows before it's cut off: `1`, `2`, or `3`. The default is `2` |
| `listMedia` | Block | Text | No | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail |
| `numberOfItemsShown` | Block | Number | No | How many entries show before the **Show more** button, like `3` |
| `columnSpan` | Block | Number | No | How many grid columns each row is wide. Without it, the full width |
| `breakpoints` | Block | Object | No | The changes from a breakpoint upward, like `listMedia` or `numberOfItemsShown` for larger windows |
| `source` | Block | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` |
| `numberOfItems` | Block | Number | No | How many entries the site reads from `source`, like `3` |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `bolt` |
| `iconColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary` |
| `containerColor` | `ListItem` | Text | No | A container color from [Color pairs](../../data/entries-and-item-types.md#color-pairs), like `tertiary-container` |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` |
| `name` | `item` | Text | Yes | The label text, as plain text |
| `disambiguatingDescription` | `item` | Text | No | The overline, one short line |
| `description` | `item` | Text | No | The supporting text, as plain text |
| `image` | `item` | Reference | No | A reference to a media record, like `{ "@id": "m3q7z" }` |
| `video` | `item` | `VideoObject` | No | A `VideoObject` |
| `offers` | `item` | Object | No | The price: `price`, a number like `19`, `priceCurrency`, an ISO 4217 code like `EUR`, and `priceSpecification.unitText`, like `per month` |
| `url` | `item` | Path | No | A path, like `/speed/` |
| `potentialAction` | `item` | List of actions | No | The buttons, each with `name`, `target`, and a button `componentType` |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg), [ItemList](https://schema.org/ItemList), and [ListItem](https://schema.org/ListItem).

## Example

A `StandardList` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "icon": "bolt",
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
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
        "description": "There's no plugin to attack.",
        "url": "/security/"
      }
    }
  ]
}
```

## Fields

A list reads the entry's `ListItem` and its `item`, as [Data model](../../data/overview.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon`, `iconColor` | `ListItem` | The leading icon |
| `image` | `item` | The leading avatar, image, or video thumbnail, as the block's `listMedia` says |
| `video` | `item` | The leading media |
| `disambiguatingDescription` | `item` | The overline |
| `name` | `item` | The label text |
| `description` | `item` | The supporting text, cut off after the block's `supportingTextLines` |
| `offers` | `item` | The trailing text: the price |
| `url` | `item` | The whole row is a link to it |
| `potentialAction` | `item` | One trailing icon button, or a menu when there are several |
| `containerColor` | `ListItem` | The row's container color. The text and icons take the matching content color |

The block's `supportingTextLines` sets how many lines of supporting text a row shows, and `breakpoints` can change it for larger windows. The rest of the text is cut off with an ellipsis where it shows, and the entry keeps it. The block's `listMedia` sets what leads a row with an image: `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail. `breakpoints` can change it for larger windows. The block's `numberOfItemsShown` sets how many rows show before a **Show more** button, and `breakpoints` can change it, like 3 rows on a phone and 6 on a computer.

Rows sit on the grid. Without `columnSpan`, a row is the full width. See [Grid](../../foundations/layout/grids-spacing/grids.md#column-span).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`

## What's missing

None.

## Open questions

None.
