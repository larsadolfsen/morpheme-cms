# HTML block

What the HTML block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `WebPageElement` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `text` | Text | Yes | The HTML to show |

The `type` column of the block's row is `WebPageElement`. See [Rows](../../data-model.md#rows).

## Entries

The block has no entries. Its HTML is its `text`.

## Example

```json
{
  "@type": "WebPageElement",
  "@id": "b5h1",
  "text": "<div class=\"booking\" data-service=\"calendar\"></div>"
}
```

## What it reads

- Its own `text`, and nothing else

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- How the frontend makes the code safe, and which elements and attributes it keeps

## Open questions

- Which schema.org type and field store the HTML block, since schema.org has no type for a piece of HTML?
