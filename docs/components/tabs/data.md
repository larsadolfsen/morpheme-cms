# Tabs

What tabs store and read: their names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement` | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | Always `mobile-menu`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `name` | The menu's name, like `Mobile menu`. On an item: its label, when it isn't the page's name | schema.org, [Thing](https://schema.org/Thing) |
| `about` | On an item: its page, by reference, like `{ "@id": "p3m8q" }` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |
| `hasPart` | The items, in order | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

## Example

The mobile menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "mobile-menu",
  "name": "Mobile menu",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "n4m2",
      "about": {
        "@id": "p3m8q"
      }
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n5b8",
      "name": "Book",
      "about": {
        "@id": "p9b4k"
      }
    }
  ]
}
```

## Fields

The mobile menu is a `SiteNavigationElement` global, like the [main menu](../navigation-rail/data.md#fields):

| Field | On | Shown as |
| :--- | :--- | :--- |
| `about` | An item | The page the tab opens. Its name is the tab's label |
| `name` | An item | The tab's label instead of the page's name |

- **Built in Globals:** a writer builds it under **Globals › Mobile menu**, picking pages, as for the [main menu](../navigation-rail/data.md#fields)
- **Always primary tabs:** the mobile menu stores no `componentType`. It sits under the header and holds the main pages, which Material 3 gives primary tabs. Secondary tabs go only below primary tabs

## Tabs block

A tabs block in a page is an `ItemList`, like the other blocks. Each tab is a `ListItem` whose `item` refers to its page by `@id`:

| Name | Value | Source |
| :--- | :--- | :--- |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `componentType` | `PrimaryTabs` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The tabs, in order | schema.org, [ItemList](https://schema.org/ItemList) |
| `name` | On the `ListItem`: the tab's label. Without it, the tab shows the page's name | schema.org, [Thing](https://schema.org/Thing) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `info` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the page, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |

A tabs block with two tabs, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7t3",
  "componentType": "PrimaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t1q8",
      "position": 1,
      "name": "Overview",
      "icon": "info",
      "item": { "@id": "p8x2k" }
    },
    {
      "@type": "ListItem",
      "@id": "t2w5",
      "position": 2,
      "name": "Code",
      "icon": "code",
      "item": { "@id": "p3m7d" }
    }
  ]
}
```

The tab whose page is the page you're on is chosen.

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
