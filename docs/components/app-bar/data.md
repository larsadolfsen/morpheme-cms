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
| `hasPart` | The blocks at the end of the bar, in order, each by reference, like `{ "@id": "b2k5" }`. Only [Buttons](../button-group/data.md) and [Search](../search/data.md) blocks | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

## Example

The header, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "hasPart": [
    {
      "@id": "b2k5"
    }
  ]
}
```

## Fields

The header is a `WPHeader` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPHeader` | The app bar variant |
| `hasPart` | `WPHeader` | The header's blocks, at the end of the bar and at the bottom of the navigation rail |
| `name` | The site | The title, a link to the home page, beside the site's logo |

- **Made by the site:** the menu button at the start of the bar and the site's name. Material 3's app bar leads with its navigation button, so neither is a block
- **At most two actions:** the header's blocks hold one action, two if necessary, as Material 3's app bar does. A Buttons block with two buttons counts as two
- **A phone button:** a Buttons block with one icon button whose `url` is a `tel:` address. See [Icon button](../icon-button/data.md)

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
