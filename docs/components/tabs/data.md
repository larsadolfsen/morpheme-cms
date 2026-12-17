# Tabs

What tabs store and read: their names, values, and fields

## Mobile menu

The mobile menu is a global. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Menu | Text | Yes | `SiteNavigationElement`. See [Rows](../../develop/data-model.md#rows) |
| `@type` | Menu, item | Text | Yes | `SiteNavigationElement` |
| `@id` | Menu, item | ID | Yes | On the menu, always `mobile-menu`, because a site has one. It's also the `id` column |
| `name` | Menu | Text | Yes | The menu's name, like `Mobile menu` |
| `name` | Item | Text | No | The item's label, when it isn't the page's name |
| `about` | Item | Reference | Yes | The page, like `{ "@id": "p3m8q" }` |
| `hasPart` | Menu | List of items | Yes | The items, in order |

See [SiteNavigationElement](https://schema.org/SiteNavigationElement) on schema.org.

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

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `@type` | Block | Text | Yes | `ItemList` |
| `componentType` | Block | Text | Yes | `PrimaryTabs` |
| `itemListElement` | Block | List of `ListItem` | Yes | The tabs, in order |
| `name` | `ListItem` | Text | No | The tab's label. Without it, the tab shows the page's name |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `info` |
| `item` | `ListItem` | Reference or object | Yes | A link tab: the page, like `{ "@id": "p8x2k" }`. A panel tab: a `WebPageElement` with the panel's content in `text` |
| `text` | `item` of a panel tab | Text | For a panel tab | The panel's content, as the Markdown of a page with `::block{#id}` lines for blocks |

See [ItemList](https://schema.org/ItemList) and [Deviations from schema.org](../../develop/data-model.md#deviations-from-schemaorg).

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

A tab is a link or a panel, depending on the block it's in. The header's menu-set tabs and the tabs block link pages. A block whose tabs switch content has panel tabs, and a panel tab opens in place and chooses its panel. One block holds tabs of one kind. A panel tab as JSON:

```json
{
  "@type": "ListItem",
  "@id": "t3k9",
  "position": 3,
  "name": "Pricing",
  "icon": "payments",
  "item": {
    "@type": "WebPageElement",
    "text": "Plans start at 9 euros a month.\n\n::block{#b2c4}"
  }
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
