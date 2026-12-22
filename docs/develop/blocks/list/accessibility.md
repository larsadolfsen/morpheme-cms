# List block

What the list block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a `ul` named by the heading right above the block, with `aria-labelledby`
- **Links:** a row with a `url` is a native link; a list without links has no key handling
- **Images:** an image's alt text is its `description`, and a decorative image gets an empty `alt`

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [List accessibility](../../../components/list/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## List

::block{#b7k3}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [List accessibility](../../../components/list/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
