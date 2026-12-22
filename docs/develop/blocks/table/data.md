# Table block

What the table block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `DataTable` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `sortable` | Boolean | No | `true` lets a visitor sort the rows by any column. Without it, `false` |
| `firstColumnHeader` | Text | No | The header of the first column, like `Plan` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` with an `item`, as the [Data table data](../../../components/table/data.md) tab lists. Each `additionalProperty` is one column.

## Example

```json
{
  "@type": "ItemList",
  "@id": "b4t5",
  "componentType": "DataTable",
  "sortable": true,
  "firstColumnHeader": "Plan",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "r1a1",
      "position": 1,
      "item": {
        "@type": "Product",
        "name": "Basic",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "name": "Pages",
            "value": 10
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "r2b2",
      "position": 2,
      "item": {
        "@type": "Product",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "name": "Pages",
            "value": 100
          }
        ]
      }
    }
  ]
}
```

## Dynamic

The cookie policy's list, always current, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b4t6",
  "componentType": "DataTable",
  "entryMode": "dynamic",
  "source": "site:cookies"
}
```

## What it reads

- Each entry's fields as columns, as the [Data table data](../../../components/table/data.md) tab lists them
- `site:cookies`, or a content type, a collection, or another `page:` or `site:` source

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
