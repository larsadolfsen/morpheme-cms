# Blog posts block

What the blog posts block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `Blog` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |

The `type` column of the block's row is `Blog`. See [Rows](../../data-model.md#rows).

## Entries

The block reads the blog's posts, each a `BlogPosting`, the same as an entries block over `/blog/`. See [What a block reads](../../blocks.md#what-a-block-reads).

## Example

```json
{
  "@type": "Blog",
  "@id": "b9p1",
  "numberOfItemsShown": 10
}
```

## What it reads

- The blog's posts, newest first
- Which posts: every post, the posts of some collections, or posts a writer picked

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- The stored names of the block's layout and of which posts it shows

## Open questions

- Is the blog block an `ItemList` over `/blog/` with its own layouts, or a `Blog` document?
