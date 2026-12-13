# App bar

What an app bar stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WPHeader` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WPHeader` | schema.org, [WPHeader](https://schema.org/WPHeader) |
| `@id` | Always `header`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `SearchAppBar`, `SmallAppBar`, `MediumFlexibleAppBar`, or `LargeFlexibleAppBar` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `potentialAction` | The header's button: one action with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

## Example

The header, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "potentialAction": [
    {
      "name": "Book a table",
      "target": "/book/",
      "componentType": "FilledButton"
    }
  ]
}
```

## Fields

The header is a `WPHeader` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPHeader` | The app bar variant |
| `potentialAction` | `WPHeader` | The header's button, at the end of the bar and at the bottom of the navigation rail |
| `name` | The site | The title, a link to the home page, beside the site's logo |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

- How does the header store its phone number button and the side its menu button sits on?
