# Dialog

What a dialog's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- A basic dialog has the `alertdialog` role and is described by its supporting text, so assistive technology can treat it as an alert. A full-screen dialog has the `dialog` role.
- A modal dialog is named by its headline. The focus moves to its first control when it opens and back where it was when it closes.
- Tab and Shift+Tab stay inside a modal dialog. Escape closes it. Space or Enter uses the button that has focus.
- A promotion opens only once the page has loaded and never while the cookie banner asks or another dialog is open. A closed promotion doesn't open again by itself.
- The cookie banner's two answers are equally easy to reach and to read.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a dialog.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/dialogs/accessibility) of dialogs in Material 3

## What's missing

None.

## Open questions

None.
