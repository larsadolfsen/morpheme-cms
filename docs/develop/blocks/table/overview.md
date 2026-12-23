# Table block

The Table block shows the entries of an ItemList as rows of a data table, with a column for each field

- Inserted as **Table**, in the Content group
- An entries block with one `componentType`, `DataTable`
- Settings: `sortable` and `firstColumnHeader`
- Each `additionalProperty` of an entry is one more column
- Dynamic: the cookie policy's list reads `site:cookies`

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Table**, in the Content group |
| Component | [Data table](../../../components/table/overview.md) |
| `componentType` | `DataTable` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the data table component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Table** when people compare the same values across entries, like plans or cookies
2. Use [List](../list/overview.md) for rows people scan one by one
3. Use [Cards](../cards/overview.md) when each entry has its own subject

## Example

A table block, as JSON in the `data` column of its row:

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

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Data table](../../../components/table/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

None.
