# List block

What the list block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `StandardList`, `SegmentedList` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `supportingTextLines` | Number | No | How many lines of supporting text a row shows, `1`, `2`, or `3`. The default is `2` |
| `listMedia` | Text | No | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail |
| `numberOfItemsShown` | Number | No | How many entries show before the **Show more** button |
| `columnSpan` | Number | No | How many grid columns each row is wide. Without it, the full width |
| `breakpoints` | Object | No | The changes from a breakpoint upward, like `listMedia` or `numberOfItemsShown` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` with an `item`, as the [List data](../../../components/list/data.md) tab lists.

## Example

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "l1a2",
      "position": 1,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Monday",
        "description": "9 to 17"
      }
    },
    {
      "@type": "ListItem",
      "@id": "l2b4",
      "position": 2,
      "icon": "schedule",
      "item": {
        "@type": "Thing",
        "name": "Tuesday",
        "description": "9 to 17"
      }
    }
  ]
}
```

## Dynamic

The five newest posts as segmented rows, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b7k4",
  "componentType": "SegmentedList",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 5,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

## What it reads

- Each entry's own fields, as the [List data](../../../components/list/data.md) tab lists them
- A content type, a collection, or a `page:` or `site:` source

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
