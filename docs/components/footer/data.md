# Footer

What a footer stores and reads: its names, values, and fields

## Global

The footer is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPFooter`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Text | Yes | `WPFooter` |
| `@id` | ID | Yes | Always `footer`, because a site has one. It's also the `id` column |
| `text` | Text | No | The content, as Markdown, with each link column as a heading and a list block, like [a page's text](../../develop/data-model.md#page-text) |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `componentType` and `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |

See [WPFooter](https://schema.org/WPFooter) on schema.org.

## Example

The footer, as JSON in the `data` column of its row:

```json
{
  "@type": "WPFooter",
  "@id": "footer",
  "text": "Coffee and lunch by the old harbor since 1998.\n\n## Practical information\n\n::block{#g3f9}"
}
```

The block `g3f9` is a list block, an `ItemList` whose entries are the links, each a `ListItem` with a `name` and a `url`. See [List](../list/data.md).

## Fields

The footer is a `WPFooter` global. [Content types](../../develop/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block. The business's name and contact details are on the [business's row](../../develop/content-types.md#the-site-and-the-business), `organization`, not the footer's:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `text` | `WPFooter` | A short text under the business's name, and the link columns: each a heading with a list block of links right below it |
| `breakpoints` | `WPFooter` | The changes from a breakpoint upward, like other `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |
| `name` | `organization` | The business's name, as a headline |
| `address`, `telephone`, `email` | `organization` | How to reach the business, as a list with leading icons |

The editor edits the footer like a page. A link column is a heading and a block. A page can put its own column in place of the links, like a post's related posts.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
