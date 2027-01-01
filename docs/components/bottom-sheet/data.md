# Bottom sheet

What a bottom sheet stores and reads: its names, values, and fields

## Promotion

A [promotion](../../data/globals.md#promotions) is a ready-made block, stored as a `WebPageElement` global. These are the names a bottom sheet reads. [Promotions](../../data/globals.md#promotions) has the rest, like the pages it shows on. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WebPageElement`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID from the editor, like `g1h2`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `StandardBottomSheet`, where the page behind it still works, or `ModalBottomSheet`, over a scrim. The promotion's block sets it, and a person doesn't choose it |
| `name`, `description`, `image`, `potentialAction` | | | As in a [dialog](../dialog/data.md#promotion) |

See [WebPageElement](https://schema.org/WebPageElement) and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

## Example

A promotion shown in a bottom sheet, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "blockType": "newsletter/signup-sheet",
  "componentType": "ModalBottomSheet",
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "image": {
    "@id": "m3q7z",
    "description": "Six loaves cooling on a wooden shelf"
  },
  "potentialAction": [
    {
      "@id": "a2m7",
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
| `componentType` | `WebPageElement` | The standard or modal bottom sheet |
| `name`, `description`, `image`, `potentialAction` | `WebPageElement` | As in a dialog |

- **Only buttons:** a promotion in a standard bottom sheet can hold only its buttons, like **Book a table** and **Call** along the bottom of a phone's screen
- **When it opens:** a modal bottom sheet opens only when a visitor selects a button, and a standard one is on the page from the start, so neither has `openOn` or `reopenLabel`
- **Larger windows:** a promotion's sheet stays a bottom sheet in every window, at most 640dp wide and centered
- **A locked sheet:** a promotion's block can allow no blocks inside it, like a booking sheet, where only its own settings change

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
