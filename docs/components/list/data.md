# List

What a list stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b7k3`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `StandardList` or `SegmentedList` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `listMedia` | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItemsShown` | How many entries show before the **Show more** button, like `3` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `columnSpan` | How many grid columns each row is wide. Without it, the full width | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `breakpoints` | The changes from a breakpoint upward, like `listMedia` or `numberOfItemsShown` for larger windows | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `bolt` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `containerColor` | On the `ListItem`: a Material 3 color role, like `tertiary-container` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the label text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: the overline, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: the supporting text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `offers` | On the `item`: the price: `price`, a number like `19`, `priceCurrency`, an ISO 4217 code like `EUR`, and `priceSpecification.unitText`, like `per month` | schema.org, [Product](https://schema.org/Product) |
| `url` | On the `item`: a path, like `/speed/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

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

A list reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon`, `iconColor` | `ListItem` | The leading icon |
| `image` | `item` | The leading avatar, image, or video thumbnail, as the block's `listMedia` says |
| `video` | `item` | The leading media |
| `disambiguatingDescription` | `item` | The overline |
| `name` | `item` | The label text |
| `description` | `item` | The supporting text |
| `offers` | `item` | The trailing text: the price |
| `url` | `item` | The whole row is a link to it |
| `potentialAction` | `item` | One trailing icon button, or a menu when there are several |
| `containerColor` | `ListItem` | The row's container color. The text and icons take the matching content color |

The block's `listMedia` sets what leads a row with an image: `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail. `breakpoints` can change it for larger windows. The block's `numberOfItemsShown` sets how many rows show before a **Show more** button, and `breakpoints` can change it, like 3 rows on a phone and 6 on a computer.

Rows sit on the grid. Without `columnSpan`, a row is the full width. See [Grid](../../foundations/layout.md#grid).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`

## What's missing

None.

## Open questions

None.
