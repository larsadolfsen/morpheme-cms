# Data table

What a data table's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- The table is a native `table` in a scroll box with `role="region"`, a name, and `tabindex="0"`, so the keyboard can scroll it and a screen reader announces its name.
- Each column header is a `th` with `scope="col"`, so a screen reader names the column with each value. An empty cell stays empty.
- A screen reader moves through the cells with its own table commands. The table has no arrow-key handling, which would fight those commands.
- If you make a theme, keep the `th` elements and their `scope`, a visible focus indicator on the scroll box, the text contrast, and a way to reach every column on a narrow screen.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page

## What's missing

None.

## Open questions

None.
