# Navigation rail

What a navigation rail stores and reads: its names, values, and fields

## Global

The main menu is a global, and every other menu you make is stored the same way under its own `@id`. A navigation rail or sidebar block can show any of them. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Menu | Text | Yes | `SiteNavigationElement`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Menu, item | Text | Yes | `SiteNavigationElement` |
| `@id` | Menu, item | ID | Yes | On the menu, always `menu`, because a site has one. It's also the `id` column |
| `name` | Menu | Text | Yes | The menu's name, like `Main menu` |
| `name` | Item | Text | No | The item's label, when it isn't the page's name |
| `icon` | Item | Text | No | The name of a [Material Symbols](https://fonts.google.com/icons) icon, like `restaurant`. The collapsed rail shows it |
| `about` | Item | Reference | One of this or `url` | The page on the site, like `{ "@id": "p3m8q" }` |
| `url` | Item | Text | One of this or `about` | The full address outside the site, like `https://example.com/` |
| `hasPart` | Menu, item | List of items | No | The items, in order. On an item: its sub-pages |
| `nesting` | Menu | Text | No | `DrillDown`, `FoldOut`, or `Panel`. Without it, `DrillDown`. See [Nesting and tabs](overview.md#nesting-and-tabs) |
| `tabs` | Menu | Text | No | `Header` or `Rail`: where the top-level items show as tabs, with each one's `hasPart` as the list below. Without it, there are no tabs. See [Nesting and tabs](overview.md#nesting-and-tabs) |
| `breakpoints` | Menu | Object | No | The changes from a breakpoint upward. A change can set `nesting`, `tabs`, and `openFrom`. Compact is the base |
| `openFrom` | Menu | Text | No | `Left` or `Right`: the side the modal rail opens from on a compact window. Without it, `Left` |
| `side` | Navigation sidebar block | Text | No | `Leading` or `Trailing`: the edge the sidebar sits on, with its modal and its menu button. Without it, `Leading`. See [Expanded navigation rail](expanded.md#as-a-block) |

See [SiteNavigationElement](https://schema.org/SiteNavigationElement) and [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg).

## Example

The main menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "menu",
  "name": "Main menu",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "n1k4",
      "icon": "restaurant",
      "about": {
        "@id": "p3m8q"
      },
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n2r7",
          "about": {
            "@id": "p4l2n"
          }
        }
      ]
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n3c9",
      "name": "Call us",
      "icon": "call",
      "about": {
        "@id": "p7c2d"
      }
    }
  ]
}
```

## Fields

The main menu is a `SiteNavigationElement` global, and each of its items is a `SiteNavigationElement` too. [Content types](../../develop/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `SiteNavigationElement` | The menu's name, read by screen readers. On an item: its label |
| `icon` | An item | The item's icon in the collapsed rail |
| `about` | An item | The page the item opens, at the page's current address. Its name is the label, unless the item has a `name` of its own |
| `url` | An item | An address outside the site |
| `hasPart` | The menu, or an item | The menu's items, in order. On an item: its sub-pages |

- **Built in Globals:** a writer builds the menu under **Globals › Menu**, picking pages. An item shows its page's name, and the writer can change the label, which stores a `name` of its own
- **Always current:** a renamed or moved page keeps its menu item, at its new address. A deleted page's item is left out, and the site check reports it, as for an [entry](../../develop/data-model.md#references)

The mobile menu, the bar of links under the header on a phone, is a second `SiteNavigationElement` with the same fields. [Tabs](../tabs/overview.md) shows it.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
