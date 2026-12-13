# Navigation rail

What a navigation rail stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement`, on the menu and on each item | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | Always `menu`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `name` | The menu's name, like `Main menu`. On an item: its label | schema.org, [Thing](https://schema.org/Thing) |
| `icon` | On an item: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `restaurant`. The collapsed rail and the navigation bar show it | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `url` | On an item: a path, like `/menu/` | schema.org, [Thing](https://schema.org/Thing) |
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
      "name": "Menu",
      "icon": "restaurant",
      "url": "/menu/",
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n2r7",
          "name": "Lunch",
          "url": "/menu/lunch/"
        }
      ]
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n3c9",
      "name": "Contact",
      "icon": "call",
      "url": "/contact/"
    }
  ]
}
```

## Fields

The main menu is a `SiteNavigationElement` global, and each of its items is a `SiteNavigationElement` too. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `SiteNavigationElement` | The menu's name, read by screen readers. On an item: its label |
| `icon` | An item | The item's icon in the collapsed rail and the navigation bar |
| `url` | An item | The page the item opens |
| `hasPart` | The menu, or an item | The menu's items, in order. On an item: its sub-pages |

The mobile menu, the bar of links under the header on a phone, is a second `SiteNavigationElement` with the same fields. [Tabs](../tabs/overview.md) shows it.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

- Does a menu item point to its page by `@id`, like an [entry](../../foundations/data-model.md#references), instead of by `url`?
