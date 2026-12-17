# Data table

A data table shows each entry of an `ItemList` as a row, with one column for each part the entries have

- Use a data table to compare the same values across entries
- Every row reads the same entry data, so a table can become any other entry block without losing content
- Each part of an entry is a column, and extra values are `additionalProperty`
- Material 3 has no data table, so this is Morpheme's own component

## Small windows

On a compact window a wide table stays one table and scrolls sideways inside its region, a named, focusable `region`, with the header row and the first column kept in view by `position: sticky`. A table in a narrow container, like the aside, changes with its container, not the window. The writer can instead change the block at compact with `breakpoints`, to a list or to cards, which show the same entries. See [Breakpoints](../../foundations/layout/breakpoints/overview.md#block-breakpoints).

## Variants

There is one data table variant.

| Variant | `componentType` |
| :--- | :--- |
| Data table | `DataTable` |

## When to use a data table

1. Use a data table when people compare values, such as plans and prices
2. Use a [list](../list/overview.md) for entries with only a name and a line of text
3. Use a [card](../card/overview.md) when each entry needs media and its own surface
4. Use a simple Markdown table in a page's text for a small table with no entries

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Column header | The part's name, and `firstColumnHeader` for the first column | A `th` with `scope="col"` |
| Name | `name` | The first column and the row header, a `th` with `scope="row"`, linked when the `item` has a `url` |
| Description | `description` | A column |
| Price | `offers` | The price, the unit, and the currency |
| Extra values | `additionalProperty` | One column each |

## Example

A `DataTable` block with one entry, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "item": { "@type": "Product", "name": "Basic", "description": "One site and a free domain.", "url": "/products/basic/", "offers": { "price": 9, "priceCurrency": "EUR" } } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../develop/data-model.md), for `ItemList`, `ListItem`, and where each part shows
- [List](../list/overview.md), for entries with only a name and a line of text

## What's missing

None.

## Open questions

None.
