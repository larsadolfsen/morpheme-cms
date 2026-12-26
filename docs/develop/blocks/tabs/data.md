# Tabs block

What the tabs block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `PrimaryTabs` or `SecondaryTabs` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path or reference | When `entryMode` is `dynamic` | Where the frontend reads the entries from: a content type, like `/blog/`, or one menu, like `{ "@id": "k7d2" }`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `showIcons` | Boolean | No | **Show icons**: `false` leaves the icons out of the tabs and submenus. Without it, `true` |
| `dropDowns` | Boolean | No | **Show submenus**, when `source` is a menu: `true` gives items with sub-pages a submenu. Without it, `false`, and an item with no page or address of its own is hidden in the block |
| `breakpoints` | Object | No | The changes from a breakpoint upward. When `source` is a menu, a change can set `dropDowns`. See [Breakpoints](#breakpoints) |

`showIcons` and `dropDowns` are Morpheme's choice. See [Deviations from schema.org](../../../data/schema-org-differences.md#deviations-from-schemaorg).

The `type` column of the block's row is `ItemList`. See [Rows](../../../data/documents-and-ids.md#rows).

## Breakpoints

A Tabs block that shows a menu is navigation, so its breakpoints are the window's five widths. Compact is the base, and `breakpoints` holds only the changes, under `medium`, `expanded`, `large`, or `extraLarge`.

A Tabs block without a menu counts the grid columns it covers, like other blocks. See [Window and columns](../../../foundations/layout/breakpoints/overview.md#window-and-columns).

## Entries

Each entry is a `ListItem` whose `item` refers to its page by `@id`, as the [Tabs data](../../../components/tabs/data.md#tabs-block) tab lists.

When `source` is a menu, the block reads one tab for each of the menu's top-level items. See the [menu's data](../../../components/navigation-rail/data.md).

## Example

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
      "item": {
        "@id": "p8x2k"
      }
    },
    {
      "@type": "ListItem",
      "@id": "t2w5",
      "position": 2,
      "name": "Code",
      "icon": "code",
      "item": {
        "@id": "p3m7d"
      }
    }
  ]
}
```

## Dynamic

One tab for each of the three newest posts, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b7t4",
  "componentType": "PrimaryTabs",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 3
}
```

## Menu

A block that shows the main menu, with submenus from expanded up:

```json
{
  "@type": "ItemList",
  "@id": "m6c2",
  "componentType": "PrimaryTabs",
  "entryMode": "dynamic",
  "source": { "@id": "k7d2" },
  "dropDowns": false,
  "breakpoints": {
    "expanded": {
      "dropDowns": true
    }
  }
}
```

## What it reads

- **Pages you pick:** each tab's page by `@id`, for its address and, without a `name`, its label, and the `icon` on each entry
- **A content type:** one tab for each entry it reads, with the `name` as the label
- **A menu:** each item's `name` or page name, its `icon`, its `about` or `url`, its `opensInNewTab`, and, for submenus, its `hasPart`

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

- Does a dynamic block with panel tabs show each entry's `description` as its panel?
