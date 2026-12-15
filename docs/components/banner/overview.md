# Banner

A banner shows a short notice at the top of every page until its time is over, like opening hours on a holiday

- Use a banner for a notice that every page should show, such as opening hours on a holiday
- The site has one notice, stored once as the `notice` global
- The banner stops showing at its `expires` time
- The banner uses only Material 3 parts and their tokens

## When to use a banner

1. Use a banner for a notice that stays until it expires
2. Use a [snackbar](../snackbar/overview.md) for a short message about something that just happened
3. Use a [dialog](../dialog/overview.md) when the message needs an answer
4. Use text in a page for information that belongs to one page

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A surface in the secondary container color |
| Icon | None | A decorative icon |
| Text | `description` | The notice |

## Example

The notice, as JSON in the `data` column of its row:

```json
{
  "@type": "SpecialAnnouncement",
  "@id": "notice",
  "description": "We're closed on 24 December.",
  "expires": "2026-12-25T00:00:00+01:00"
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
