# Media block

What the media block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Alt text:** the `description` of the image's use, which starts as the default in its media record. A decorative image gets an empty `alt`, never an empty `description`
- **Videos:** without JavaScript the thumbnail is a link to the video's own page, and captions work as for any video when the service has them
- **Lightbox:** an image that opens full size follows the [full-screen carousel](../../../components/carousel/full-screen.md#lightbox)

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Card accessibility](../../../components/card/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Media

::block{#m6a1}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Card accessibility](../../../components/card/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
