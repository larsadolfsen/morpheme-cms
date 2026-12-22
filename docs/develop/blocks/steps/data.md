# Steps block

What the steps block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `Steps` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `itemListOrder` | Text | No | `https://schema.org/ItemListOrderAscending` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` whose `item` is a `HowToStep`, as the [Steps data](../../../components/steps/data.md) tab lists.

## Example

```json
{
  "@type": "ItemList",
  "@id": "b4s2",
  "componentType": "Steps",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s1a1",
      "position": 1,
      "item": {
        "@type": "HowToStep",
        "name": "Choose a theme",
        "description": "Pick the look of your frontend."
      }
    },
    {
      "@type": "ListItem",
      "@id": "s2b2",
      "position": 2,
      "item": {
        "@type": "HowToStep",
        "name": "Write a page",
        "description": "Add text and blocks."
      }
    }
  ]
}
```

## What it reads

- Each entry's `name` as the step's heading and `description` as its text
- A content type or a `page:` or `site:` source, when the block is dynamic

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
