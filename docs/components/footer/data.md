# Footer

What a footer stores and reads: its names, values, and fields

## Global

The footer is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `WPFooter`. See [Rows](../../foundations/data-model.md#rows) |
| `@type` | Text | Yes | `WPFooter` |
| `@id` | ID | Yes | Always `footer`, because a site has one. It's also the `id` column |
| `description` | Text | No | A short text, as plain text |
| `hasPart` | List of `SiteNavigationElement` | No | The link columns. Each has a `name` and its links in `hasPart`, and each link has a `name` and a `url` |
| `breakpoints` | Object | No | The changes from a window size upward, like another `componentType` or other blocks. Compact is the base. See [Layout](../../foundations/layout.md#header-footer-and-sidebar) |

See [WPFooter](https://schema.org/WPFooter) and [SiteNavigationElement](https://schema.org/SiteNavigationElement) on schema.org.

## Example

The footer, as JSON in the `data` column of its row:

```json
{
  "@type": "WPFooter",
  "@id": "footer",
  "description": "Coffee and lunch by the old harbor since 1998.",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "g3f9",
      "name": "Practical information",
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n6d1",
          "name": "Delivery",
          "url": "/delivery/"
        },
        {
          "@type": "SiteNavigationElement",
          "@id": "n7p3",
          "name": "Privacy policy",
          "url": "/privacy/"
        }
      ]
    }
  ]
}
```

## Fields

The footer is a `WPFooter` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block. The business's name and contact details are on the [business's row](../../foundations/content-types.md#the-site-and-the-business), `organization`, not the footer's:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `description` | `WPFooter` | A short text under the business's name |
| `hasPart` | `WPFooter` | The link columns, each a `SiteNavigationElement` with a heading in `name` and its links in `hasPart` |
| `breakpoints` | `WPFooter` | The changes from a window size upward, like other link columns. Compact is the base. See [Layout](../../foundations/layout.md#header-footer-and-sidebar) |
| `name` | `organization` | The business's name, as a headline |
| `address`, `telephone`, `email` | `organization` | How to reach the business, as a list with leading icons |

A page can put its own column in place of the links, like a post's related posts.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
