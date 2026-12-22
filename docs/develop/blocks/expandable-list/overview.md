# Expandable list block

The Expandable list block shows each entry as a row that opens to show more, in a standard or a segmented style

- Inserted as **Expandable list**, in the Lists group
- An entries block: standard or segmented rows that open and close
- Changes into any other entries block without losing an entry
- Settings: `singleOpen`, `listMedia`, `numberOfItemsShown`, `columnSpan`
- A list of questions and answers uses `Question` entries

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Expandable list**, in the Lists group |
| Component | [Expandable list](../../../components/expandable-list/overview.md) |
| `componentType` | `StandardExpandableList`, `SegmentedExpandableList` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the expandable list component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Expandable list** when each row has a longer text that most visitors skip, like an answer in a list of questions
2. Use [List](../list/overview.md) when every row should stay readable
3. Use [Steps](../steps/overview.md) when the order matters

## Example

A expandable list block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4q1",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "q1a1",
      "position": 1,
      "item": {
        "@type": "Question",
        "name": "Can I change the theme later?",
        "description": "Yes. Your content stays as it is."
      }
    },
    {
      "@type": "ListItem",
      "@id": "q2b2",
      "position": 2,
      "item": {
        "@type": "Question",
        "name": "Does it need plugins?",
        "description": "No. Apps add what a frontend needs."
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Expandable list](../../../components/expandable-list/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

None.
