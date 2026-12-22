# Cookie list block

What the cookie list block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `DataTable` |
| `source` | Path | Yes | `site:cookies` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data-model.md#rows).

## Entries

Each cookie is a `ListItem` with its `name`, and `additionalProperty` for who sets it, what for, how long it lasts, and its category. See [Sources that read the page or the frontend](../../blocks.md#sources-that-read-the-page-or-the-site).

## Example

```json
{
  "@type": "ItemList",
  "@id": "b8c4",
  "componentType": "DataTable",
  "source": "site:cookies"
}
```

## What it reads

- Every cookie an installed app lists in its `cookies`, plus the ones a scanner added

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- Whether the Cookie list block and the Table block with `site:cookies` stay two blocks

## Open questions

None.
