# Gallery block

What the gallery block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Alt text:** each image's `description`; a decorative image gets an empty `alt`
- **Lightbox:** opens as a full-screen dialog, closes with Escape, and returns focus to the image
- **Filter chips:** native controls that say whether they are on

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Card accessibility](../../../components/card/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Gallery

::block{#g7q2}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Card accessibility](../../../components/card/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
