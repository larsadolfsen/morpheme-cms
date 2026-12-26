# Icon button

What an icon button stores and reads: its names, values, and fields

An icon button is an entry of a [Buttons](../button-group/data.md) block, alone or in a group. This page lists every name it stores.

## Entry

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `componentType` | `ListItem` | Text | Yes | `StandardIconButton`, `FilledIconButton`, `FilledTonalIconButton`, or `OutlinedIconButton` |
| `icon` | `ListItem` | Text | Yes | The name of a Material Symbols icon, like `call` |
| `name` | `item` | Text | Yes | Its accessible name, like `Call us`, which the tooltip shows too |
| `url` | `item` | Path or URL | No | Where it goes, like `tel:+4512345678` |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg) for `componentType` and `icon`.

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

## Fields

An icon button reads these fields of its entry:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon` | `ListItem` | The icon |
| `name` | `item` | The accessible name and the tooltip |
| `url` | `item` | The button is a link to it |
| `componentType` | `ListItem` | The variant |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Button group](../button-group/data.md), for the block that holds an icon button

## What's missing

None.

## Open questions

None.
