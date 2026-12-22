# Blog posts block

What the blog posts block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names the list, with `aria-labelledby`
- **Pages:** the numbered pages are native links, and the current page is marked

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`


A page's text names the block with its heading, then places the block:

```markdown
## Blog posts

::block{#b9p1}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries


## What's missing

None.

## Open questions

None.
