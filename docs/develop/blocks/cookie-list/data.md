# Cookie list block

What the cookie list block stores and reads: its names, values, and fields

## Block

The Cookie list block has no fields. The cookie policy on a page is a [Table](../table/data.md) block, which stores these names:

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `DataTable`, or any other entries component |
| `source` | Path | Yes | `site:cookies` |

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

- Every cookie an installed app lists in its `cookies`, plus the ones a scanner added. Each is a `ListItem` with its `name`, and `additionalProperty` for who sets it, what for, how long it lasts, and its category. See [Sources that read the page or the site](../../blocks.md#sources-that-read-the-page-or-the-site)

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries

## What's missing

- What the Cookie list block stores in a page, since it has no fields

## Open questions

- Does the Cookie list block stay, now that a [Table](../table/overview.md) block with `source` set to `site:cookies` shows the policy?
