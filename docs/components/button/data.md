# Button

What a button stores and reads: its names, values, and fields

A button is one action in an `item`'s `potentialAction`. This page lists every name it stores.

## Action

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@id` | ID | Yes | A short ID from the editor, like `a1k3`. It never changes |
| `name` | Text | Yes | The label, as plain text, like `Buy Pro` |
| `target` | Path or URL | No | A path, like `/buy/pro/`, a full address, or a `tel:` or `mailto:` address, which makes the button a link. Or `#` and the `@id` of a popup or bottom sheet, like `#g1h2`, to open it |
| `copyText` | Text | No | Text the button copies, like `WINTER10`. A button has this or a `target`, never both |
| `componentType` | Text | Yes | `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, or `TextButton` |

The action sits in the `potentialAction` list of an `item`. See [potentialAction](https://schema.org/potentialAction) on schema.org and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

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

A button reads these fields of its action:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | An action in `potentialAction` | The label |
| `target` | An action in `potentialAction` | The button is a link to it, or opens the promotion |
| `copyText` | An action in `potentialAction` | The button copies it, and a [snackbar](../snackbar/overview.md) says "Copied" |
| `componentType` | An action in `potentialAction` | The variant |

A button with only one entry is a block of its own. See [Button group](../button-group/data.md).

A button that copies a discount code:

```json
{
  "@id": "a5c2",
  "name": "Copy WINTER10",
  "copyText": "WINTER10",
  "componentType": "FilledButton"
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `potentialAction` and `componentType`
- [Button group](../button-group/data.md), for a block of buttons

## What's missing

None.

## Open questions

None.
