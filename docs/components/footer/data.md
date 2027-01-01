# Footer

What a footer stores and reads: its names, values, and fields

## Global

The footer is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPFooter`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `WPFooter` |
| `@id` | ID | Yes | Always `footer`, because a site has one. It's also the `id` column |
| `text` | Text | No | The content, as Markdown, with each link column as a heading and a list block, like [a page's text](../../data/page-text-and-blocks.md#page-text) |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `componentType` and `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |

See [WPFooter](https://schema.org/WPFooter) on schema.org.

## Example

The footer, as JSON in the `data` column of its row:

```json
{
  "@type": "WPFooter",
  "@id": "footer",
  "text": "Coffee and lunch by the old harbor since 1998.\n\n## Practical information\n\n::block{#g3f9}\n\n---\n\n::block{#k7d2}"
}
```

The block `g3f9` is a list block, an `ItemList` whose entries are the links, each a `ListItem` with a `name` and a `url`. See [List](../list/data.md). The block `k7d2` is a buttons block with the legal links as text buttons, shown in the bottom row because it follows the divider.

## Fields

The footer is a `WPFooter` global. [Content types](../../data/globals.md) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block. The business's logo, name, and contact details are on the [business's row](../../data/globals.md#the-site-and-the-business), `organization`, not the footer's:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `text` | `WPFooter` | The lead under the business's name (the text before the first heading), the link columns (each a heading with a list block of links right below it), and the bottom row (what follows the last `---`) |
| `breakpoints` | `WPFooter` | The changes from a window size upward, like other `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |
| `logo` | `organization` | The site's logo, as an image in its own colors |
| `name` | `organization` | The business's name, as a headline |
| `address`, `telephone`, `email` | `organization` | How to reach the business, as a list with leading icons |

The editor edits the footer like a page. A link column is a heading and a block. A page can add its own column after the others, like a post's related posts.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../data/globals.md), for the globals

## What's missing

None.

## Open questions

None.
