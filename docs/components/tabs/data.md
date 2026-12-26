# Tabs

What tabs store and read: their names, values, and fields

## Menu tabs

Tabs that show a menu store nothing of their own: each tab is one of the menu's items. A [tabs block](../../develop/blocks/tabs/overview.md) shows any menu this way. See the [menu's data](../navigation-rail/data.md).

## Tabs block

A tabs block in a page is an `ItemList`, like the other blocks. Each tab is a `ListItem` whose `item` refers to its page by `@id`:

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `@type` | Block | Text | Yes | `ItemList` |
| `componentType` | Block | Text | Yes | `PrimaryTabs` or `SecondaryTabs` |
| `itemListElement` | Block | List of `ListItem` | Yes | The tabs, in order |
| `name` | `ListItem` | Text | No | The tab's label. Without it, the tab shows the page's name |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `info` |
| `item` | `ListItem` | Reference or object | Yes | A link tab: the page, like `{ "@id": "p8x2k" }`. A panel tab: a `WebPageElement` with the panel's content in `text` |
| `text` | `item` of a panel tab | Text | For a panel tab | The panel's content, as the Markdown of a page with `::block{#id}` lines for blocks |

See [ItemList](https://schema.org/ItemList) and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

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

A tab is a link or a panel, depending on the block it's in. The tabs block's tabs link pages. A block whose tabs switch content has panel tabs, and a panel tab opens in place and chooses its panel. One block holds tabs of one kind. A panel tab as JSON:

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
