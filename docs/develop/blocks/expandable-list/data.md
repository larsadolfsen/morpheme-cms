# Expandable list block

What the expandable list block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `StandardExpandableList`, `SegmentedExpandableList` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `singleOpen` | Boolean | No | `true` when only one row is open at a time, the default. `false` lets any number of rows be open |
| `listMedia` | Text | No | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail |
| `numberOfItemsShown` | Number | No | How many entries show before the **Show more** button |
| `columnSpan` | Number | No | How many grid columns each row is wide. Without it, the full width |
| `breakpoints` | Object | No | The changes from a breakpoint upward |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` with an `item`, as the [Expandable list data](../../../components/expandable-list/data.md) tab lists. `description` is the text that opens.

## Example

```json
{
  "@type": "ItemList",
  "@id": "b4q1",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "q1a1",
      "position": 1,
      "item": {
        "@type": "Question",
        "name": "Can I change the theme later?",
        "description": "Yes. Your content stays as it is."
      }
    },
    {
      "@type": "ListItem",
      "@id": "q2b2",
      "position": 2,
      "item": {
        "@type": "Question",
        "name": "Does it need plugins?",
        "description": "No. Apps add what a frontend needs."
      }
    }
  ]
}
```

## Dynamic

Ten questions from an app's content type, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b4q2",
  "componentType": "StandardExpandableList",
  "entryMode": "dynamic",
  "source": "/faq/",
  "numberOfItems": 10
}
```

## What it reads

- Each entry's own fields, as the [Expandable list data](../../../components/expandable-list/data.md) tab lists them
- A content type, a collection, or a `page:` or `site:` source

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
