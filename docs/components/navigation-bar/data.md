# Navigation bar

What a navigation bar stores and reads: its names, values, and fields

## Items

A navigation bar stores nothing of its own. It reads the items of a `SiteNavigationElement`, the same shape as the [navigation rail](../navigation-rail/data.md): a list of three to five items, each with an icon and a label. Store these names and values exactly. The site, themes, and apps read them by these names.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `@type` | List, item | Text | Yes | `SiteNavigationElement` |
| `@id` | List, item | ID | Yes | A fixed id, like `shop-bar` |
| `name` | List | Text | Yes | The bar's name, read by screen readers |
| `name` | Item | Text | No | The item's label, when it isn't the page's name |
| `icon` | Item | Text | Yes | The name of a [Material Symbols](https://fonts.google.com/icons) icon, like `home`. The open destination shows its filled form |
| `about` | Item | Reference | One of this or `url` | The page on the site, like `{ "@id": "p1" }` |
| `url` | Item | Text | One of this or `about` | The full address outside the site |
| `hasPart` | List | List of items | Yes | Three to five items, in order |

See [SiteNavigationElement](https://schema.org/SiteNavigationElement) and [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg).

- **Layout:** it isn't stored. A compact window shows [vertical](vertical.md) items and a medium window [horizontal](horizontal.md) items
- **Open destination:** it follows the current page, so it isn't stored
- **Badges:** an app sets a dot or a count on an item's icon when it draws the bar. A [badge](../badge/data.md) isn't stored with the items
- **Always current:** a renamed or moved page keeps its item, at its new address. A deleted page's item is left out, and the site check reports it, as for an [entry](../../foundations/data-model.md#references)

## Example

Four destinations, as JSON in the `data` column of the row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "shop-bar",
  "name": "Shop",
  "hasPart": [
    { "@type": "SiteNavigationElement", "@id": "b1", "name": "Home", "icon": "home", "about": { "@id": "p1" } },
    { "@type": "SiteNavigationElement", "@id": "b2", "name": "Search", "icon": "search", "about": { "@id": "p2" } },
    { "@type": "SiteNavigationElement", "@id": "b3", "name": "Cart", "icon": "shopping_cart", "about": { "@id": "p3" } },
    { "@type": "SiteNavigationElement", "@id": "b4", "name": "Account", "icon": "person", "about": { "@id": "p4" } }
  ]
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail data](../navigation-rail/data.md), for the same fields on the main menu
- [Content types](../../foundations/content-types.md#globals), for the globals

## What's missing

None.

## Open questions

None.
