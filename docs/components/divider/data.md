# Divider

What a divider stores and reads: its names, values, and fields

## Entry

Store this name and value exactly. The site, themes, and apps read it by this name, and the gateway's storage contract stores it the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `divider` | `ListItem` | Boolean | No | `true` draws a line above the entry's buttons |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

## Example

A divider above an entry's buttons, as JSON in its `ListItem`:

```json
{
  "@type": "ListItem",
  "@id": "e1a7",
  "position": 1,
  "divider": true,
  "item": {
    "@type": "Thing",
    "name": "Pro",
    "potentialAction": [
      {
        "@id": "a5t2",
        "name": "Buy Pro",
        "target": "/buy/pro/",
        "componentType": "FilledButton"
      }
    ]
  }
}
```

## Fields

An entry asks for a divider with its `ListItem`'s `divider`, as [Data model](../../data/entries-and-item-types.md#entries) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `divider` | `ListItem` | A line above the entry's buttons |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
