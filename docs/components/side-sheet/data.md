# Side sheet

What a side sheet stores and reads: its names, values, and fields

## Global

The sidebar is a `WPSideBar` global. Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPSideBar`. See [Rows](../../foundations/data-model.md#rows) |
| `@type` | Text | Yes | `WPSideBar` |
| `@id` | ID | Yes | Always `sidebar`, because a site has one. It's also the `id` column |
| `componentType` | Text | Yes | `StandardSideSheet` or `ModalSideSheet` |
| `hasPart` | List of references | Yes | The blocks, in order, each by reference: `[{ "@id": "b4m9" }, { "@id": "b5k2" }]` |
| `breakpoints` | Object | No | The changes from a window size upward, like another `componentType` or other blocks. Compact is the base. See [Layout](../../foundations/layout.md#header-footer-and-sidebar) |

See [WPSideBar](https://schema.org/WPSideBar) on schema.org and [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg).

## Example

The sidebar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "sidebar",
  "componentType": "StandardSideSheet",
  "hasPart": [
    { "@id": "b4m9" },
    { "@id": "b5k2" }
  ]
}
```

## Fields

The sidebar is a `WPSideBar` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPSideBar` | The side sheet variant |
| `hasPart` | `WPSideBar` | The blocks it shows, in order, each by its `@id` |
| `breakpoints` | `WPSideBar` | The changes from a window size upward, like another `componentType` or other blocks. Compact is the base. See [Layout](../../foundations/layout.md#header-footer-and-sidebar) |

The sidebar shows only on a template with `sidebar: true`. See [Templates](../../foundations/content-types.md#templates).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

- A divider as a block of its own, so an editor can place one between two blocks. Today a [divider](../divider/overview.md) is only a setting on an entry.

## Open questions

None.
