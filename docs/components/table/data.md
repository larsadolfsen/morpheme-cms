# Data table

What a data table stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b4m9`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `DataTable` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `breakpoints` | The changes from a breakpoint upward | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `bolt` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Product` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: a column, as plain text. A link when the `item` has a `url` | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: a column, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: a column, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `offers` | On the `item`: the price: `price`, a number like `19`, `priceCurrency`, an ISO 4217 code like `EUR`, and `priceSpecification.unitText`, like `per month` | schema.org, [Product](https://schema.org/Product) |
| `additionalProperty` | On the `item`: one column each: a `PropertyValue` with the column header in `name` and the cell in `value` | schema.org, [additionalProperty](https://schema.org/additionalProperty) |
| `url` | On the `item`: a path, like `/products/basic/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

## Example

A `DataTable` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Product",
        "name": "Basic",
        "description": "One site and a free domain.",
        "url": "/products/basic/",
        "offers": {
          "price": 9,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        }
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Product",
        "name": "Pro",
        "description": "Everything in Basic, plus a custom domain.",
        "url": "/products/pro/",
        "offers": {
          "price": 19,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        }
      }
    }
  ]
}
```

## Fields

A data table reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes. A column shows only when an entry has its part, in this order:

| Column | Field | On |
| :--- | :--- | :--- |
| Media | `image`, `video`, or an avatar from `image` | `item` |
| Media | `icon`, `iconColor` | `ListItem` |
| Text | `name`, a link when the `item` has a `url` | `item` |
| Text | `disambiguatingDescription` | `item` |
| Text | `description` | `item` |
| Text | The price, from `offers` | `item` |
| Text | The unit, from `offers.priceSpecification.unitText` | `item` |
| Text | Each `additionalProperty`, with its `name` as the column header, in the order of the first entry | `item` |
| Last | `potentialAction`, the buttons | `item` |

A column that's empty in every row is left out. The table's accessible name is the heading right above it, with `aria-labelledby`. See [Data table columns](../../foundations/layout.md#data-table-columns).

Every table on a page is a data table. A table the writer pastes or types becomes one, with each row an entry, the first column its `name`, and every other column an `additionalProperty`.

A data table fills the row and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout.md#grid).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and where each part shows

## What's missing

None.

## Open questions

- Is `additionalProperty` a deviation from schema.org on an `item` type that schema.org doesn't list it on? schema.org lists it on some types, like `Product` and `Place`.
