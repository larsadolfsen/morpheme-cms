# Banner

What a banner stores and reads: its names, values, and fields

## Global

The notice is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `SpecialAnnouncement`. See [Rows](../../foundations/data-model.md#rows) |
| `@type` | Text | Yes | `SpecialAnnouncement` |
| `@id` | ID | Yes | Always `notice`, because a site has one. It's also the `id` column |
| `description` | Text | Yes | The notice, as plain text |
| `expires` | Date and time | No | An ISO 8601 date and time, like `2026-12-25T00:00:00+01:00` |

See [SpecialAnnouncement](https://schema.org/SpecialAnnouncement) on schema.org.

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

## Fields

The notice is a `SpecialAnnouncement` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `description` | `SpecialAnnouncement` | The text |
| `expires` | `SpecialAnnouncement` | When the banner stops showing, as an ISO 8601 date and time. Without it, the banner shows until it's turned off |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
