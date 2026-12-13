# Button

What a button stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `potentialAction` | A list of actions on an `item` | schema.org, [potentialAction](https://schema.org/potentialAction) |
| `@id` | A short ID from the editor, like `a1k3`, on each action. Never changes | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `name` | The label, as plain text, like `Buy Pro` | schema.org, [Action](https://schema.org/Action) |
| `target` | A path, like `/buy/pro/`, or a full address | schema.org, [Action](https://schema.org/Action) |
| `componentType` | `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, or `TextButton` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

## Example

The buttons of an entry, as JSON in its `item`:

```json
{
  "@type": "Product",
  "name": "Pro",
  "potentialAction": [
    {
      "@id": "a3p4",
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "FilledButton"
    },
    {
      "@id": "a4r8",
      "name": "Compare plans",
      "target": "/pricing/",
      "componentType": "OutlinedButton"
    }
  ]
}
```

## Fields

A button in the site's data is one action in an `item`'s `potentialAction`:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | An action in `potentialAction` | The label |
| `target` | An action in `potentialAction` | The button is a link to it |
| `componentType` | An action in `potentialAction` | The variant |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `potentialAction` and `componentType`

## What's missing

None.

## Open questions

None.
