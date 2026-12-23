# Buttons block

The Buttons block shows its entries as a group of buttons, or one button when it has one entry

- Inserted as **Buttons**, in the Buttons group
- An entries block: a standard or connected group, or one button
- Each entry is a button that links to a page
- Dynamic: a row of social links from `site:sameAs`

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Buttons**, in the Buttons group |
| Component | [Button group](../../../components/button-group/overview.md) |
| `componentType` | `StandardButtonGroup`, `ConnectedButtonGroup`, a button's own, like `FilledButton`, with one entry |
| Dynamic | Yes. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the button group component draws it, so the block changes into any other entries block without losing an entry.

## When to use it

1. Use **Buttons** to prompt an action, like booking or contacting
2. Use [Tabs](../tabs/overview.md) to link a few related pages and show which one you're on
3. Use a [button](../../../components/button/overview.md) in the text only for a link inside a sentence

## Example

A buttons block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b2g6",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "g1a1",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Book a table",
        "url": "/book/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "g2b2",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "See the menu",
        "url": "/menu/"
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Button group](../../../components/button-group/overview.md), for how the component looks and when to use it
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

None.
