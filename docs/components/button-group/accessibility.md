# Button group

What a button group's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- The group has the `group` role and is named by the heading right above the block, with `aria-labelledby`. It isn't a tab stop. Each button is a native link and its own tab stop. Enter follows it.
- A button's name is its label, from the `item`'s `name`.
- A button's target grows to 48 by 48 CSS pixels where there's room, and never overlaps the next button's target.
- The base theme meets WCAG 2.2 AA for each button's text, container, and outline colors. If you make a theme, keep that contrast and a visible focus indicator on every button.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/button-groups/accessibility) of button groups in Material 3

## What's missing

None.

## Open questions

None.
