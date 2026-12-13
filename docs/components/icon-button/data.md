# Icon button

What an icon button stores and reads: its names, values, and fields

## Names and values

An icon button is an entry of a [Buttons](../button-group/data.md) block, alone or in a group. Store these names and values exactly:

| Name | Value | Source |
| :--- | :--- | :--- |
| `componentType` | On the `ListItem`: `StandardIconButton`, `FilledIconButton`, `FilledTonalIconButton`, or `OutlinedIconButton` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `call` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | On the `item`: its accessible name, like `Call us`, which the tooltip shows too | schema.org, [Thing](https://schema.org/Thing) |
| `url` | On the `item`: where it goes, like `tel:+4512345678` | schema.org, [Thing](https://schema.org/Thing) |

## Example

A Buttons block with one icon button that calls the business, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7c3",
  "componentType": "StandardIconButton",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e5p1",
      "position": 1,
      "componentType": "StandardIconButton",
      "icon": "call",
      "item": {
        "@type": "Thing",
        "name": "Call us",
        "url": "tel:+4512345678"
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
