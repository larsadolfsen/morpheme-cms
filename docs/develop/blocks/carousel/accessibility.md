# Carousel block

What the carousel block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names it, with `aria-labelledby`
- **Keys and focus:** the carousel's own keys and focus order apply. See the [Carousel accessibility](../../../components/carousel/accessibility.md) tab
- **Lightbox:** an image that opens in the lightbox follows the rules of the [full-screen carousel](../../../components/carousel/full-screen.md)

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Carousel accessibility](../../../components/carousel/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Carousel

::block{#b3c8}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Carousel accessibility](../../../components/carousel/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
