# Blog posts block

The Blog posts block shows the newest posts of the Blog app, and is required on the blog page

- Inserted as **Blog posts**, in the Content group, and added by the [Blog](../../../apps/blog.md) app
- A special block with a schema.org type of its own, `Blog`
- Shows posts as a list or as a featured post followed by a list
- Required on the blog page, so the editor never removes it
- It never changes into another block, only its layout

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Special. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Blog posts**, in the Content group |
| Component | The theme's components, as the [Blog](../../../apps/blog.md) app draws them |
| `componentType` | The layouts of the `Blog` block |
| Dynamic | No. It always reads the blog's posts |

A block is a pattern a person meets as one thing, and a [component](../../layers.md#the-layers) is a part it is built from.

## When to use it

1. Use **Blog posts** on the blog page, where it is required
2. Use [Cards](../cards/overview.md) with `source` set to `/blog/` to show posts anywhere else, as cards, a list, or a table

## Example

A blog posts block, as JSON in the `data` column of its row:

```json
{
  "@type": "Blog",
  "@id": "b9p1",
  "numberOfItemsShown": 10
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

- The stored names of the block's layout and of which posts it shows

## Open questions

- Is the blog block an `ItemList` over `/blog/` with its own layouts, or a `Blog` document?
