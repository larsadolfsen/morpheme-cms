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
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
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

## What it reads

- Each tab's page by `@id`, for its address and, without a `name`, its label
- `icon` on each entry

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- Whether a tabs block can be dynamic, and what it would read

## Open questions

None.
