# Blog posts block

What the blog posts block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `Blog` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `design` | Text | No | The layout: empty for a list, or `featured` for the newest post large |
| `show` | Text | Yes | `all`, `categories` for posts with some tags, or `picked`. The default is `categories` |
| `categories` | List of tags | No | The tags of the posts shown. Without tags, all posts are shown |
| `count` | Text | When `show` is `categories` | How many posts: `3`, `4`, `5`, or `6`. The default is `3` |
| `order` | Text | When `show` is `categories` | `newest` or `random`. The default is `newest` |
| `picked` | List of posts | When `show` is `picked` | Up to 6 posts, in order |
| `link` | Text | No | A tag or the whole blog that the **All posts** link opens |

The `type` column of the block's row is `Blog`. See [Rows](../../data-model.md#rows).

## Entries

The block has no entries of its own. It reads the blog's posts, each a `BlogPosting`. See [What a block reads](../../blocks.md#what-a-block-reads).

## Example

```json
{
  "@type": "Blog",
  "@id": "b9p1",
  "design": "featured",
  "show": "categories",
  "count": "3",
  "order": "newest"
}
```

## What it reads

- The blog's posts, newest first or in random order
- Which posts: every post, the posts with some tags, or posts a writer picked
- When the block is dynamic, the same as an entries block over `/blog/`

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- What the Blog app changes about this block when it is installed

## Open questions

- Are the names of the settings stored as they are, or renamed to schema.org names where it has them?
