# Bottom sheet

What a bottom sheet's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- A modal bottom sheet has the `dialog` role, named by its headline. The focus moves into it when it opens and back when it closes, and Escape closes it.
- The drag handle is the only labeled part of the sheet's frame. Its role is `button`, and Space or Enter changes the sheet's height.
- A standard bottom sheet, like a promotion with only buttons, doesn't take the focus, and the keyboard reaches it after the page's content.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a bottom sheet.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) of bottom sheets in Material 3

## What's missing

None.

## Open questions

None.
