# Carousel

What a carousel's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- The carousel is a region with the `carousel` role description and a name. Tab places focus on the first item, then Tab or the arrow keys move between items. Up and Down move focus out of the carousel.
- An item with a `url` is a native link. Enter follows it.
- A Show all button after the carousel opens a page with every item in a grid, so people reach every item without scrolling sideways. Both are native `button` elements.
- With reduced motion on, items don't change size as they scroll and have no parallax.
- The base theme meets WCAG 2.2 AA for the item text and the focus indicator. If you make a theme, keep that contrast, a visible focus indicator on every item with a `url`, and the DOM order as the reading order.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/carousel/accessibility) of carousels in Material 3

## What's missing

None.

## Open questions

None.
