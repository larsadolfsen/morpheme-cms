# Card

What a card's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names the list of cards, with `aria-labelledby`. The block doesn't store a name of its own
- **Actionable card:** a card with a `url` has the link role. It's one tab stop, and Enter follows the link
- **Non-actionable card:** a card without a `url` is purely a container, so it has no role and isn't a tab stop. Every button in it is a tab stop, in order
- **Action area:** in a block with `moreText`, the card has no role. Its text button is the tab stop
- **Images:** the alt text of an image is its `description`. A decorative image gets an empty `alt`, so screen readers skip it. See [Every image is an ImageObject](../../foundations/media.md#every-image-is-an-imageobject)
- **Contrast:** the base theme meets WCAG 2.2 AA for the container, text, and outline colors of a card. A theme should keep the same contrast and a visible focus indicator on every card with a `url`

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## What's missing

None.

## Open questions

None.
