# List block

The List block shows each entry of an ItemList as a row, in a standard or a segmented style

- Inserted as **List**, in the Lists group
- An entries block: standard or segmented rows
- Changes into any other entries block without losing an entry
- Settings: `supportingTextLines`, `listMedia`, `numberOfItemsShown`, `columnSpan`
- Dynamic: shows posts, products, or any content type

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **List**, in the Lists group |
| Component | [List](../../../components/list/overview.md) |
| `componentType` | `StandardList`, `SegmentedList` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the list component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **List** for short rows that people scan, each with a label, a line of text, and perhaps an image
2. Use [Cards](../cards/overview.md) when each entry has its own subject
3. Use [Expandable list](../expandable-list/overview.md) when each row hides a longer text

## Example

A list block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "l1a2",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Monday",
        "description": "9 to 17"
      }
    },
    {
      "@type": "ListItem",
      "@id": "l2b4",
      "position": 2,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Tuesday",
        "description": "9 to 17"
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [List](../../../components/list/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

None.
