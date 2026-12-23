# Tabs block

The Tabs block links a few related pages as tabs, with the tab of the page you're on chosen

- Inserted as **Tabs**, in the Buttons group
- Each tab is a link to a page, with a label and an icon
- Put the same block on each page so the tabs stay in place
- The tab of the page you're on is chosen
- Static, with its own tabs, or Dynamic, showing one of your menus
- Add it to the header to show a menu as a tab bar

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Tabs**, in the Buttons group |
| Component | [Tabs](../../../components/tabs/overview.md) |
| `componentType` | `PrimaryTabs` |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the tabs component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Tabs** to link a few pages that belong together, like the parts of one guide
2. Use **Tabs** in the [header](../../../components/app-bar/overview.md#component-and-blocks) to show a menu under the app bar
3. Use [Buttons](../buttons/overview.md) to prompt an action rather than to move between sibling pages

## Example

A tabs block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7t3",
  "componentType": "PrimaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t1q8",
      "position": 1,
      "name": "Overview",
      "icon": "info",
      "item": {
        "@id": "p8x2k"
      }
    },
    {
      "@type": "ListItem",
      "@id": "t2w5",
      "position": 2,
      "name": "Code",
      "icon": "code",
      "item": {
        "@id": "p3m7d"
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Tabs](../../../components/tabs/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

- Does a dynamic block with panel tabs show each entry's `description` as its panel?
