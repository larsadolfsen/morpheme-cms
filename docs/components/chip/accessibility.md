# Chip

What a chip's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- A chip's name is its label. A remove button has its own name, like "Remove vegan".
- Chips have the `button` role, and a set where only one can be chosen uses the radio role. A link chip keeps the link role.
- Tab moves to the chips, and Space or Enter activates or chooses one.
- The base theme draws a chip's outline in the outline color role, not outline variant, so the label and the outline stand out from the page by a contrast of 3:1 or more.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every chip.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/chips/accessibility) of chips in Material 3

## What's missing

None.

## Open questions

None.
