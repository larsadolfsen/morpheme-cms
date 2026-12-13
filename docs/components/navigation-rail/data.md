# Navigation rail

What a navigation rail stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement`, on the menu and on each item | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | Always `menu`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `name` | The menu's name, like `Main menu`. On an item: its label, when it isn't the page's name | schema.org, [Thing](https://schema.org/Thing) |
| `icon` | On an item: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `restaurant`. The collapsed rail shows it | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `about` | On an item for a page on the site: the page, by reference, like `{ "@id": "p3m8q" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |
| `url` | On an item for an address outside the site: the full address, like `https://example.com/` | schema.org, [Thing](https://schema.org/Thing) |
| `hasPart` | The items, in order. On an item: its sub-pages | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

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

The main menu is a `SiteNavigationElement` global, and each of its items is a `SiteNavigationElement` too. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `SiteNavigationElement` | The menu's name, read by screen readers. On an item: its label |
| `icon` | An item | The item's icon in the collapsed rail |
| `about` | An item | The page the item opens, at the page's current address. Its name is the label, unless the item has a `name` of its own |
| `url` | An item | An address outside the site |
| `hasPart` | The menu, or an item | The menu's items, in order. On an item: its sub-pages |

- **Built in Globals:** a writer builds the menu under **Globals › Menu**, picking pages. An item shows its page's name, and the writer can change the label, which stores a `name` of its own
- **Always current:** a renamed or moved page keeps its menu item, at its new address. A deleted page's item is left out, and the site check reports it, as for an [entry](../../foundations/data-model.md#references)

The mobile menu, the bar of links under the header on a phone, is a second `SiteNavigationElement` with the same fields. [Tabs](../tabs/overview.md) shows it.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
