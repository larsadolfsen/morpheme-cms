# Dialog

What a dialog stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WebPageElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WebPageElement` | schema.org, [WebPageElement](https://schema.org/WebPageElement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | How it opens: `BasicDialog`, `StandardBottomSheet`, or `ModalBottomSheet`, Material 3's names for the variants | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | The headline, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `description` | The supporting text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | A reference to a media record: `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | The buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |
| `openOn` | When it opens: `time`, `scroll`, `exit` as the visitor is about to leave, or `button` only when a button opens it | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `openAt` | With `time`, the seconds after the page opens. With `scroll`, how far down the page is scrolled, in percent | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

## Example

A promotion shown in a dialog, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "componentType": "BasicDialog",
  "openOn": "time",
  "openAt": 5,
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "image": {
    "@id": "m3q7z"
  },
  "potentialAction": [
    {
      "@id": "a1k3",
      "name": "Shop now",
      "target": "/shop/",
      "componentType": "FilledButton"
    }
  ]
}
```

## Fields

A promotion is a `WebPageElement` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | A basic dialog, or a standard or modal [bottom sheet](../bottom-sheet/overview.md) |
| `name` | `WebPageElement` | The headline |
| `description` | `WebPageElement` | The supporting text |
| `image` | `WebPageElement` | An image above the headline |
| `potentialAction` | `WebPageElement` | The buttons |

- **Opening:** a visitor who closes a promotion doesn't see it again by itself, but a button that opens it still does. It never opens while the cookie banner or another dialog is open, and a scroll made with the keyboard doesn't count
- **Only buttons:** a promotion needs only `potentialAction`. `name`, `description`, and `image` are optional, so a standard bottom sheet with one button is a promotion too

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for promotions

## What's missing

None.

## Open questions

None.
