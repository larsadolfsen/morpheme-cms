# Side sheet

What a side sheet stores and reads: its names, values, and fields

## Global

The supporting pane is a `WPSideBar` global. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPSideBar`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Text | Yes | `WPSideBar` |
| `@id` | ID | Yes | Always `supportingPane`, because a site has one. It's also the `id` column |
| `componentType` | Text | Yes | `StandardSideSheet` or `ModalSideSheet` |
| `text` | Text | Yes | The content, as Markdown, with each block on a line of its own as `::block{#b4m9}`, like [a page's text](../../develop/data-model.md#page-text) |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `componentType` and `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |

See [WPSideBar](https://schema.org/WPSideBar) on schema.org and [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg).

## Example

The supporting pane, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "supportingPane",
  "componentType": "StandardSideSheet",
  "text": "## Opening hours\n\n::block{#b4m9}\n\n::block{#b5k2}"
}
```

## Fields

The supporting pane is a `WPSideBar` global. [Content types](../../develop/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPSideBar` | The side sheet variant |
| `text` | `WPSideBar` | The content: text and blocks, like a page |
| `breakpoints` | `WPSideBar` | The changes from a breakpoint upward, like another `componentType` or other `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |

The supporting pane shows only on a layout with `supportingPane: true`. See [Layouts](../../develop/content-types.md#layouts).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals

## What's missing

- A divider as a block of its own, so an editor can place one between two blocks. Today a [divider](../divider/overview.md) is only a setting on an entry.

## Open questions

None.
