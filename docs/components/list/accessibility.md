# List

What a list's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- A list is a native `ul`, named by the heading right above the block with `aria-labelledby`. The block stores no name of its own.
- A row with a `url` is a native link. Tab moves to each link in turn, and Enter follows it.
- A list without links isn't interactive and has no key handling. A list draws no selection, so it has no list box or option roles.
- A row's label and supporting text sit inside its link, so together they name the link. Rows that link to different pages need different names.
- Icons are hidden from screen readers. A leading image's alt text is its `description`, and an image marked `decorative` gets an empty `alt`.
- The focus indicator uses `--mo-comp-list-focus-indicator-color`. If you make a theme, keep it visible.

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## What's missing

None.

## Open questions

None.
