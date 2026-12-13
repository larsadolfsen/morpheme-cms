# Side sheet

What a side sheet stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WPSideBar` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WPSideBar` | schema.org, [WPSideBar](https://schema.org/WPSideBar) |
| `@id` | Always `sidebar`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `StandardSideSheet` or `ModalSideSheet` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `hasPart` | One block, by reference: `{ "@id": "b4m9" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

## Example

The sidebar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "sidebar",
  "componentType": "StandardSideSheet",
  "hasPart": {
    "@id": "b4m9"
  }
}
```

## Fields

The sidebar is a `WPSideBar` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPSideBar` | The side sheet variant |
| `hasPart` | `WPSideBar` | The block it shows, by its `@id` |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

- The variant pages have no stored data: the JSON that the editor saves for each variant.

## Open questions

None.
