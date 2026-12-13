# Banner

What a banner stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SpecialAnnouncement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SpecialAnnouncement` | schema.org, [SpecialAnnouncement](https://schema.org/SpecialAnnouncement) |
| `@id` | Always `notice`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `description` | The notice, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `expires` | An ISO 8601 date and time, like `2026-12-25T00:00:00+01:00` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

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
