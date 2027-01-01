# Dialog

What a dialog stores and reads: its names, values, and fields

## Promotion

A [promotion](../../data/globals.md#promotions) is a ready-made block, stored as a `WebPageElement` global. These are the names a dialog reads. [Promotions](../../data/globals.md#promotions) has the rest, like the pages it shows on. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WebPageElement`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID from the editor, like `g1h2`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `BasicDialog`, `StandardBottomSheet`, or `ModalBottomSheet`. The promotion's block sets it, and a person doesn't choose it |
| `name` | Text | With `BasicDialog` or `ModalBottomSheet` | The headline, as plain text. It names the dialog for a screen reader too |
| `description` | Text | No | The supporting text, as plain text |
| `image` | Reference | No | A reference to a media record: `{ "@id": "m3q7z" }` |
| `potentialAction` | List of actions | When the block asks for buttons | The buttons, each with `name`, `target` or `copyText`, and a button `componentType`, which the block sets |
| `openOn` | Text | With `BasicDialog` | When it opens: `time`, `scroll`, `exit` as the visitor is about to leave, or `button` only when a button opens it |
| `openAt` | Number | With `time` or `scroll` | With `time`, the seconds after the page opens. With `scroll`, how far down the page is scrolled, in percent |
| `reopenLabel` | Text | No | With `BasicDialog`: the text of the button that opens it again after a visitor closes it. Without it, no button shows. See [Promotions](../../data/globals.md#promotions) |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg) and [WebPageElement](https://schema.org/WebPageElement).

## Example

A promotion shown in a dialog, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "componentType": "BasicDialog",
  "isPartOf": { "@id": "site" },
  "openOn": "time",
  "openAt": 5,
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "image": {
    "@id": "m3q7z",
    "description": "Six loaves cooling on a wooden shelf"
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

A promotion is a `WebPageElement` global. [Content types](../../data/globals.md) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | A basic dialog, or a standard or modal [bottom sheet](../bottom-sheet/overview.md) |
| `name` | `WebPageElement` | The headline |
| `description` | `WebPageElement` | The supporting text |
| `image` | `WebPageElement` | An image above the headline |
| `potentialAction` | `WebPageElement` | The buttons |

- **Opening:** a visitor who closes a promotion doesn't see it again by itself, but a button that opens it still does, like the one `reopenLabel` adds. It never opens by itself while the cookie banner or another dialog is open, and a scroll made with the keyboard doesn't count
- **What it needs:** the promotion's block says which fields it has and which it requires. A sign-up needs its form and no button, and a standard bottom sheet can have only its buttons

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Promotions](../../data/globals.md#promotions), for what a promotion is and where it shows
- [Promotions from an app](../../apps/promotions.md), for how to make a promotion block

## What's missing

None.

## Open questions

None.
