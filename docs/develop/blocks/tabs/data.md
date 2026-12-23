# Tabs block

What the tabs block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `PrimaryTabs` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path or reference | When `entryMode` is `dynamic` | Where the frontend reads the entries from: a content type, like `/blog/`, or one menu, like `{ "@id": "menu" }`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` whose `item` refers to its page by `@id`, as the [Tabs data](../../../components/tabs/data.md#tabs-block) tab lists.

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

A tab bar showing a menu, one tab for each top-level item:

```json
{
  "@type": "ItemList",
  "@id": "b7t5",
  "componentType": "PrimaryTabs",
  "entryMode": "dynamic",
  "source": { "@id": "menu" }
}
```

## What it reads

- Each tab's page by `@id`, for its address and, without a `name`, its label
- `icon` on each entry
- When the block is dynamic, one tab for each entry it reads, or for each top-level item of its menu, with the `name` as the label

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

- Does a dynamic block with panel tabs show each entry's `description` as its panel?
