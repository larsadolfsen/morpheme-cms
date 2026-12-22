# Cookie list block

The Cookie list block shows every cookie the site sets, and comes with the Cookie banner app

- Inserted as **Cookie list**, in the Content group, and added by the [Cookie banner](../../../apps/cookie-banner.md) app
- Shows the same list as a data table with `source` set to `site:cookies`
- It has no Dynamic setting and never changes into another block
- Its list is always current, because the site reads it when it renders the page

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Tools. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Cookie list**, in the Content group |
| Component | [Data table](../../../components/table/overview.md) |
| `componentType` | `DataTable` |
| Dynamic | No. Its `source` is always `site:cookies` |

The block holds the data and the settings, and the data table component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Cookie list** on the cookie policy page
2. Use [Table](../table/overview.md) with `source` set to `site:cookies` only when the policy needs another layout of the same list

## Example

A cookie list block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b8c4",
  "componentType": "DataTable",
  "source": "site:cookies"
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Data table](../../../components/table/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- Whether the Cookie list block and the Table block with `site:cookies` stay two blocks

## Open questions

None.
