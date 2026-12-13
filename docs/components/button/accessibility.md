# Button

What a button's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- A button's name is its label. An icon in a button is decorative and has no name of its own.
- Each button is one tab stop. Enter follows a link, and Space or Enter activates a `button` element.
- A button's target is at least 48 by 48 CSS pixels where there's room, and never overlaps the next button's target.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every button.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/buttons/accessibility) of buttons in Material 3

## What's missing

None.

## Open questions

- Is a button with a target a native link, as a card and a button group are? Then Enter follows it, and Space scrolls the page.
