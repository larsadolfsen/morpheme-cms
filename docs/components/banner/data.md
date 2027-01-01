# Banner

What a banner stores and reads: its names, values, and fields

## Notification

On the site, a banner shows a [notification](../../data/globals.md#morphemes-promotions), which is a promotion. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WebPageElement`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID, like `n4c8`. It's also the `id` column |
| `componentType` | Text | Yes | `Banner` |
| `description` | Text | Yes | The message, as plain text |
| `containerColor` | Text | No | A container color from [Color pairs](../../data/entries-and-item-types.md#color-pairs), like `primary-container`. Without it, the secondary container color |
| `potentialAction` | List of actions | No | One button, with `name`, a `target` or a `copyText`, and the `componentType` `TextButton`, as in a [dialog](../dialog/data.md#promotion) |

A promotion also has the names every promotion shares, like `isPartOf` for its pages. See [Promotions](../../data/globals.md#promotions). When it starts and ends is its [schedule](../../data/status-and-history.md#schedule), not a field.

See [WebPageElement](https://schema.org/WebPageElement) on schema.org.

## Example

A notification on every page, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "n4c8",
  "componentType": "Banner",
  "isPartOf": { "@id": "site" },
  "description": "We're closed on 24 December."
}
```

A notification with a button, on one page:

```json
{
  "@type": "WebPageElement",
  "@id": "n7d3",
  "componentType": "Banner",
  "isPartOf": [{ "@id": "p3k9w" }],
  "containerColor": "primary-container",
  "description": "20% off everything until Sunday.",
  "potentialAction": [{ "@id": "a5s2", "name": "Shop now", "target": "/shop/", "componentType": "TextButton" }]
}
```

## Fields

What the banner shows from the notification's row:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `description` | `WebPageElement` | The text |
| `containerColor` | `WebPageElement` | The background. The color of the text, icon, and button follows from it |
| `potentialAction` | `WebPageElement` | The [text button](../button/text.md), after the text |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Promotions](../../data/globals.md#promotions), for what a promotion is and where it shows

## What's missing

None.

## Open questions

None.
