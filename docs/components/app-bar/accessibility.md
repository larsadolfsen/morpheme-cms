# App bar

What an app bar's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- The header is the page's `banner` landmark, and the main menu is a `navigation` landmark named "Main menu".
- The open page's link has `aria-current="page"`.
- The menu button's name is "Open menu", and `aria-expanded` gives the menu's state.
- Tab moves through the title, the links, and the actions, in that order. Space or Enter uses the one that has focus.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every link and button in the header.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## What's missing

None.

## Open questions

None.
