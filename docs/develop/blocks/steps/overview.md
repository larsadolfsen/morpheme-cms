# Steps block

The Steps block shows the entries of an ItemList as numbered steps in order

- Inserted as **Steps**, in the Lists group
- An entries block with one `componentType`, `Steps`
- Each entry is a `HowToStep` with its number in `position`
- Changes into any other entries block without losing an entry

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Steps**, in the Lists group |
| Component | [Steps](../../../components/steps/overview.md) |
| `componentType` | `Steps` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the steps component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Steps** when the order matters, like a process or a recipe
2. Use [List](../list/overview.md) when the order doesn't matter
3. Use [Expandable list](../expandable-list/overview.md) when each entry hides a longer text

## Example

A steps block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4s2",
  "componentType": "Steps",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s1a1",
      "position": 1,
      "item": {
        "@type": "HowToStep",
        "name": "Choose a theme",
        "description": "Pick the look of your frontend."
      }
    },
    {
      "@type": "ListItem",
      "@id": "s2b2",
      "position": 2,
      "item": {
        "@type": "HowToStep",
        "name": "Write a page",
        "description": "Add text and blocks."
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Steps](../../../components/steps/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

None.
