# App bar

What an app bar stores and reads: its names, values, and fields

## Global

The header is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPHeader`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Text | Yes | `WPHeader` |
| `@id` | ID | Yes | Always `header`, because a site has one. It's also the `id` column |
| `componentType` | Text | Yes | `SearchAppBar`, `SmallAppBar`, `MediumFlexibleAppBar`, or `LargeFlexibleAppBar` |
| `text` | Text | No | The header's blocks, as Markdown with each block on a line of its own as `::block{#b2k5}`, like [a page's text](../../develop/data-model.md#page-text). Only [Buttons](../button-group/data.md), [Search](../search/data.md), [Tabs](../../develop/blocks/tabs/data.md), and [navigation rail and sidebar](../navigation-rail/data.md) blocks. See [Component and blocks](overview.md#component-and-blocks) |
| `backArrow` | Boolean | No | `true` makes the leading button a back arrow, which returns to the previous page, on pages that have one. Without it, `false`: the leading button is the menu button. One setting for the whole frontend |
| `scrollBehavior` | Text | No | `Sticky`, `Static`, or `HideOnScroll`. Without it, `Sticky`. See [Scroll behavior](overview.md#scroll-behavior) |
| `readingProgress` | Boolean | No | `true` shows a thin bar at the header's lower edge that fills as the page scrolls. Without it, `false`. See [Scroll effects](../../styles/motion.md#scroll-effects) |
| `breakpoints` | Object | No | The changes from a breakpoint upward. A change can set `componentType`, `text`, `scrollBehavior`, and `readingProgress`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |

See [WPHeader](https://schema.org/WPHeader) and [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg).

## Example

The header, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "text": "::block{#b2k5}"
}
```

## Fields

The header is a `WPHeader` global. [Content types](../../develop/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPHeader` | The app bar variant |
| `text` | `WPHeader` | The header's blocks. Search and Buttons show in the trailing elements and at the bottom of the navigation rail |
| `backArrow` | `WPHeader` | A back arrow as the leading button |
| `breakpoints` | `WPHeader` | The changes from a breakpoint upward, like another `componentType` or other `text`. Compact is the base. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane) |
| `name` | The site | The headline, a link to the home page, beside the site's logo |

- **Parts:** Material 3 fixes the app bar's parts. The leading button and the headline are the site's. Search and Buttons blocks go in the trailing elements, a Tabs block goes in a row under the bar, and a navigation rail or sidebar block goes at the side. The editor offers only those blocks
- **Same format as a page:** a writer edits the header's blocks in the editor like a page's, and a button is a block
- **Made by the site:** the leading button and the headline. Neither is a block
- **At most two actions:** the trailing elements hold one action, two if necessary, as Material 3's app bar does. A Buttons block with two buttons counts as two
- **A phone button:** a Buttons block with one icon button whose `url` is a `tel:` address. See [Icon button](../icon-button/data.md)

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals

## What's missing

- What fills the subtitle.
- `readingProgress` is one setting for the whole site. Blogs, news and long articles use it most, so it may belong to the post and article layouts instead of the header.

## Open questions

- Which pages have a back arrow, and where does it lead a visitor who has no previous page?
- Does the menu button show on a wide screen when the header has no menu block?
- Where exactly do the navigation rail and sidebar blocks sit, and does the sidebar's own menu button become the leading button?
- Can the navigation rail and sidebar blocks show any menu, as the Tabs block does?
- Is the site's `mobileNavigation` setting still needed when you add and remove the Tabs block per breakpoint?
