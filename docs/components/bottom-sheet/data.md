# Bottom sheet

What a bottom sheet stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WebPageElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WebPageElement` | schema.org, [WebPageElement](https://schema.org/WebPageElement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `BottomSheet` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name`, `description`, `image`, `potentialAction` | As in a [dialog](../dialog/data.md#names-and-values) | schema.org, [Thing](https://schema.org/Thing) |

## Example

A promotion shown in a bottom sheet, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "componentType": "BottomSheet",
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "image": {
    "@id": "m3q7z"
  },
  "potentialAction": [
    {
      "name": "Shop now",
      "target": "/shop/",
      "componentType": "FilledButton"
    }
  ]
}
```

## Fields

A promotion in a bottom sheet has the same fields as one in a [dialog](../dialog/data.md#fields):

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | `BottomSheet` |
| `name`, `description`, `image`, `potentialAction` | `WebPageElement` | As in a dialog |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

- The variant pages have no stored data: the JSON that the editor saves for each variant.

## Open questions

- What is the action bar's `componentType`? `BottomSheet` alone doesn't tell it from a modal promotion.
