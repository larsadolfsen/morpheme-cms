# Tooltip

What a tooltip's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- A tooltip shows on hover and on focus, and Escape hides it.
- A plain tooltip, or a rich tooltip with only text, has the `tooltip` role. A rich tooltip with a link or a button doesn't, because a `tooltip` can't hold anything you interact with.
- A plain tooltip repeats a name the element already has, so it adds nothing a screen reader needs.
- A rich tooltip with a link or a button stays open while the pointer or the focus is on it. Tab moves into it, from top to bottom, and on to the rest of the page, so the focus is never trapped.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/tooltips/accessibility) of tooltips in Material 3

## What's missing

None.

## Open questions

None.
