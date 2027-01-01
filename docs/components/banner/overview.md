# Banner

A banner shows a short message along the top of the page, like a day you're closed

- Use a banner for a message at the top of the page, such as opening hours on a holiday
- On the site, a banner shows a [notification](../../data/globals.md#morphemes-promotions), which is a promotion
- Like every promotion, it shows on the pages chosen for it, and can have a start and an end
- The banner uses only Material 3 parts and their tokens

## When to use a banner

1. Use a banner for a message at the top that stays until its time is over or a visitor closes it
2. Use a [snackbar](../snackbar/overview.md) for a short message about something that just happened
3. Use a [dialog](../dialog/overview.md) when the message needs an answer
4. Use text in a page for information that belongs to that page and has no end

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `containerColor` | A surface in the secondary container color, or in the color chosen for it |
| Icon | None | A decorative icon |
| Text | `description` | The message |
| Button | `potentialAction` | Optional: one text button, after the text |
| Close button | None | An [icon button](../icon-button/overview.md) that closes the banner on every page |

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

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
