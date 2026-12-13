# Expandable list

What an expandable list's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- Each row is a native `details` with a `summary`, so the browser handles the keyboard and the open state without script. Enter or Space opens and closes a row.
- The `summary` text is the `item`'s `name`, so a screen reader announces the name people see. The trailing icon is hidden from screen readers.
- The Read more button in an open row is a native link.
- If you make a theme, keep the `details` and `summary` elements, a visible focus indicator on each `summary` and link, more than a color change between closed and open, a 48 by 48 pixel target for each `summary`, and no motion when a person asks for less.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/lists/accessibility) of expandable lists in Material 3

## What's missing

None.

## Open questions

None.
