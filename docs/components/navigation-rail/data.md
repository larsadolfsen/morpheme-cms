# Navigation rail

What a navigation rail stores and reads: its names, values, and fields

## Global

Each menu is a global, stored under its own `@id`. A navigation rail or sidebar block can show any of them, and so can the header's menu button. A menu holds only its items: how it shows is set [where it's placed](#where-a-menu-is-placed). Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Menu | Text | Yes | `SiteNavigationElement`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Menu, item | Text | Yes | `SiteNavigationElement` |
| `@id` | Menu, item | ID | Yes | A short ID from the editor, like `k7d2`. On the menu it's also the `id` column |
| `name` | Menu | Text | Yes | The menu's name, like `Main menu` |
| `name` | Item | Text | Without `about` | The item's label. With `about`, leave it out to use the page's name |
| `icon` | Item | Text | No | The name of a [Material Symbols](https://fonts.google.com/icons) icon, like `restaurant`. The rail shows it |
| `about` | Item | Reference | No | The page on the site, like `{ "@id": "p3m8q" }`. An item has `about`, `url`, or neither |
| `url` | Item | Text | No | The full address outside the site, like `https://example.com/` |
| `opensInNewTab` | Item | Boolean | No | `true` opens the item's page or address in a new tab. Without it, `false` |
| `hasPart` | Menu, item | List of items | Without `about` and `url`, on an item | The items, in order. On an item: its sub-pages |

See [SiteNavigationElement](https://schema.org/SiteNavigationElement) and [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg).

## Example

A menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "k7d2",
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
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n6d5",
      "name": "More",
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n7h3",
          "name": "Gift cards",
          "url": "https://example.com/gift-cards/",
          "opensInNewTab": true
        }
      ]
    }
  ]
}
```

## Fields

A menu is a `SiteNavigationElement` global, and each of its items is a `SiteNavigationElement` too. [Content types](../../develop/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `SiteNavigationElement` | The menu's name, read by screen readers. On an item: its label |
| `icon` | An item | The item's icon in the rail |
| `about` | An item | The page the item opens, at the page's current address. Its name is the label, unless the item has a `name` of its own |
| `url` | An item | An address outside the site |
| `opensInNewTab` | An item with `about` or `url` | The item opens in a new tab, with the `open_in_new` icon after its label. See [Items](overview.md#items) |
| `hasPart` | The menu, or an item | The menu's items, in order. On an item: its sub-pages. An item with no `about` or `url` only opens them |

- **Built in Globals:** a writer builds each menu under **Globals › Menu**, picking pages. An item shows its page's name, and the writer can change the label, which stores a `name` of its own
- **Always current:** a renamed or moved page keeps its menu item, at its new address. A deleted page's item is left out, and the site check reports it, as for an [entry](../../develop/data-model.md#references)
- **As many menus as you like:** you add, rename, and delete menus, and none is fixed. A new site starts with one, named `Main menu`
- **Delete:** a menu is [archived](../../develop/data-model.md#archive-and-delete) like anything else, after you remove it from the headers and blocks that show it

## Where a menu is placed

The same menu can show differently in two places, so these settings are on the [header](../app-bar/data.md#header), for the menu its menu button opens, or on the block:

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `source` | Header, block | Reference | No | The menu to show, like `{ "@id": "k7d2" }` |
| `nesting` | Header, navigation sidebar block | Text | No | `DrillDown`, `FoldOut`, or `Panel`. Without it, `DrillDown`. See [Nesting and tabs](overview.md#nesting-and-tabs) |
| `tabs` | Header, navigation sidebar block | Text | No | `Rail`: the top-level items show as tabs at the top of the rail, with each one's `hasPart` as the list below. Without it, there are no tabs. See [Nesting and tabs](overview.md#nesting-and-tabs) |
| `openFrom` | Header | Text | No | `Left` or `Right`: the side the modal rail opens from on a compact window. Without it, `Left` |
| `side` | Navigation sidebar block | Text | No | `Leading` or `Trailing`: the edge the sidebar sits on, with its modal and its menu button. Without it, `Leading`. See [Expanded navigation rail](expanded.md#as-a-block) |
| `breakpoints` | Header, navigation sidebar block | Object | No | The changes from a breakpoint upward. A change can set `nesting` and `tabs`, and on the header `openFrom`. Compact is the base |

A header whose menu button opens a menu from the right:

```json
{
  "@type": "WPHeader",
  "@id": "h4m7",
  "name": "Main header",
  "text": "::block{#a2k9}",
  "source": { "@id": "k7d2" },
  "openFrom": "Right"
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

- The header's `openFrom` takes `Left` or `Right`, and the sidebar's `side` takes `Leading` or `Trailing`. Should the two use the same values?
- `tabs` takes only `Rail`. Can a change in `breakpoints` turn the tabs off again from a width up?
