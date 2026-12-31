# Blog posts block

The Blog posts block shows the posts of the Blog app as a list or with the newest post large

- Inserted as **Blog posts**, in the Content group, and added by the [Blog](../../../apps/preinstalled/blog.md) app
- A special block with a schema.org type of its own, `Blog`
- Two layouts: a list, or the newest post large above the rest
- Shows all posts, the posts with some tags, or posts a writer picked
- It never changes into another block, only its layout

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Special. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Blog posts**, in the Content group |
| Component | [Plain card](../../../components/card/plain.md) for the newest post when it's shown large, and [List](../../../components/list/overview.md) for the others |
| Layouts | `list`, `featured` |
| Dynamic | No. It always reads the blog's posts |

A block is a pattern a person meets as one thing, and a [component](../../layers.md#the-layers) is a part it is built from.

## When to use it

1. Use **Blog posts** to show the blog's posts in one block
2. Use [Cards](../cards/overview.md) with `source` set to `/blog/` to show posts as cards, a list, or a table that changes into other components

## Example

A blog posts block, as JSON in the `data` column of its row:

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

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Data model](../../../data/overview.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- What the Blog app changes about this block when it is installed

## Open questions

- Are the names of the settings stored as they are, or renamed to schema.org names where it has them?
