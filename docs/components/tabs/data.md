# Tabs

What tabs store and read: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement` | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | Always `mobile-menu`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `PrimaryTabs` or `SecondaryTabs` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | The menu's name, like `Mobile menu`. On an item: its label | schema.org, [Thing](https://schema.org/Thing) |
| `url` | On an item: a path, like `/book/` | schema.org, [Thing](https://schema.org/Thing) |
| `hasPart` | The items, in order | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

## Example

The mobile menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "mobile-menu",
  "name": "Mobile menu",
  "componentType": "PrimaryTabs",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "n4m2",
      "name": "Menu",
      "url": "/menu/"
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n5b8",
      "name": "Book",
      "url": "/book/"
    }
  ]
}
```

## Fields

The mobile menu is a `SiteNavigationElement` global, like the [main menu](../navigation-rail/data.md#fields):

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | The mobile menu | The tabs variant |
| `name` | An item | The tab's label |
| `url` | An item | The page the tab opens |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

- The variant pages have no stored data: the JSON that the editor saves for each variant.

## Open questions

- Does the mobile menu need a `componentType` at all, when only tabs show it?
