# Data table

What a data table stores and reads: its names, values, and fields

## Block and entries

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Block | Text | Yes | `ItemList` |
| `@type` | Block | Text | Yes | `ItemList` |
| `@id` | Block | ID | Yes | A short ID from the editor, like `b4m9`. Never changes. The `id` column |
| `componentType` | Block | Text | Yes | `DataTable` |
| `itemListElement` | Block | List of `ListItem` | One of this or `source` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` |
| `sortable` | Block | Boolean | No | `true` lets a visitor sort the rows by any column. Without it, `false` |
| `firstColumnHeader` | Block | Text | No | The header of the first column, like `Plan`. The first column holds each entry's `name` and is the row header of its row |
| `breakpoints` | Block | Object | No | The changes from a breakpoint upward |
| `source` | Block | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` |
| `numberOfItems` | Block | Number | No | How many entries the site reads from `source`, like `3` |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `bolt` |
| `iconColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary` |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Product` |
| `name` | `item` | Text | Yes | A column, as plain text. A link when the `item` has a `url` |
| `disambiguatingDescription` | `item` | Text | No | A column, one short line |
| `description` | `item` | Text | No | A column, as plain text |
| `image` | `item` | Reference | No | A reference to a media record, like `{ "@id": "m3q7z" }` |
| `video` | `item` | `VideoObject` | No | A `VideoObject` |
| `offers` | `item` | Object | No | The price: `price`, a number like `19`, `priceCurrency`, an ISO 4217 code like `EUR`, and `priceSpecification.unitText`, like `per month` |
| `additionalProperty` | `item` | List of `PropertyValue` | No | One column each: a `PropertyValue` with the column header in `name` and the cell in `value`, a Text or a Number. A number aligns the column right and sorts it as numbers |
| `url` | `item` | Path | No | A path, like `/products/basic/` |
| `potentialAction` | `item` | List of actions | No | The buttons, each with `name`, `target`, and a button `componentType` |

See [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg), [ItemList](https://schema.org/ItemList), and [ListItem](https://schema.org/ListItem).

## Example

A `DataTable` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "firstColumnHeader": "Plan",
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

A data table reads the entry's `ListItem` and its `item`, as [Data model](../../develop/data-model.md) describes. A column shows only when an entry has its part, in this order:

| Column | Field | On |
| :--- | :--- | :--- |
| Media | `image`, `video`, or an avatar from `image` | `item` |
| Media | `icon`, `iconColor` | `ListItem` |
| Text | `name`, a link when the `item` has a `url` | `item` |
| Text | `disambiguatingDescription` | `item` |
| Text | `description` | `item` |
| Text | The fields the item's type adds, in this order: `startDate`, `datePublished`, `location`, `author` | `item` |
| Text | The price, from `offers` | `item` |
| Text | The unit, from `offers.priceSpecification.unitText` | `item` |
| Text | Each `additionalProperty`, with its `name` as the column header, in the order of the first entry | `item` |
| Last | `potentialAction`, the buttons | `item` |

The first column is the row header: its `name` names the row, and `firstColumnHeader` heads the column. A column that's empty in every row is left out, and an entry shows only what its own type adds, so a table of a `Product` and an `Event` has a cell only where the entry's type has that field. The header of each such column is the label of the field, like "Price" or "Starts". The table's accessible name is the heading right above it, with `aria-labelledby`.

Every table on a page is a data table. A table the writer pastes or types becomes one, with each row an entry, the first column its `name`, and every other column an `additionalProperty`. The header cell of the first column is `firstColumnHeader`, and the other header cells are the `name` of each `additionalProperty`. A table without a header row has neither.

A data table fills the row and doesn't use `columnSpan`. It keeps the value. See [Column span](../../foundations/layout/grids-spacing/grids.md#column-span).

## Switch to cards

A data table, a list, and cards read the same entries, so changing `componentType` from `DataTable` to a card type, like `FilledCard`, shows the same entries as cards. Each entry keeps all its own data, `name`, `description`, `offers`, and `additionalProperty`, and each display shows only the fields it needs, so a card needn't show an extra column. A data table turns them into columns: the header of an extra column is the `name` of its `additionalProperty`, and the header of the first column is `firstColumnHeader`, the only label the entries don't hold. A column's data type is the type of its `value`: a JSON number is a number, a string is text.

## Extra columns

A value for the Storage column, as JSON in the entry's `item`:

```json
{ "additionalProperty": [{ "@type": "PropertyValue", "@id": "x4s9", "name": "Storage", "value": "100 GB" }] }
```

Use `additionalProperty` only for values the CMS has no field for. A value that has a field, like `startDate` on an `Event` or the price in `offers`, goes in that field.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../develop/data-model.md), for `ItemList`, `ListItem`, and where each part shows

## What's missing

None.

## Open questions

None.
