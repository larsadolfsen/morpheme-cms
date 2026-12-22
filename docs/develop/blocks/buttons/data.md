# Buttons block

What the buttons block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `StandardButtonGroup`, `ConnectedButtonGroup`, a button's own, like `FilledButton`, with one entry |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each entry is a `ListItem` with an `item` that has a `name` and a `url`, as the [Button group data](../../../components/button-group/data.md) tab lists.

## Example

```json
{
  "@type": "ItemList",
  "@id": "b2g6",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "g1a1",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Book a table",
        "url": "/book/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "g2b2",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "See the menu",
        "url": "/menu/"
      }
    }
  ]
}
```

## Dynamic

A row of social links, with each network's logo from an installed icon set, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b2g7",
  "componentType": "StandardButtonGroup",
  "entryMode": "dynamic",
  "source": "site:sameAs"
}
```

## What it reads

- Each entry's `name`, `url`, and `icon`
- `site:sameAs`, the business's profiles, or a `page:` or `site:` source

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

None.

## Open questions

None.
