# Image and text block

What the image and text block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names it, with `aria-labelledby`. The block stores no name
- **Reading order:** the image comes before the text in the page, also when it's shown on the right
- **Links:** an entry with a `url` is one native link, and an entry without one holds its own buttons
- **Images:** the alt text of an image is its `description`. A decorative image gets an empty `alt`, so screen readers skip it

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Move the image with `mediaPlacement`, never by changing the order of the markup
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Card accessibility](../../../components/card/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Our bakery

::block{#b6h2}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Card accessibility](../../../components/card/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
