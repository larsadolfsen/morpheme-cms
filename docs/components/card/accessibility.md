# Card

What a card's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names the list of cards, with `aria-labelledby`. The block stores no name of its own
- **Link card:** a card with a `url` has the link role and is one tab stop. Enter follows the link
- **Action area:** in a block with `moreText`, the card has no role, and its text button is the tab stop
- **Container:** a card without a `url` has no role and isn't a tab stop. Its buttons are, in order
- **Images:** an image's alt text is its `description`. An image marked `decorative` gets an empty `alt`, which screen readers skip. See [Every image is an ImageObject](../../foundations/media.md#every-image-is-an-imageobject)
- **Contrast:** the base theme meets WCAG 2.2 AA for the card's container, text, and outline colors. If you make a theme, keep the same contrast, and a visible focus indicator on every card with a `url`

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## What's missing

None.

## Open questions

None.
