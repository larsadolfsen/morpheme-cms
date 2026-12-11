# Table guidelines

These guidelines say what to put in a table and how a table adapts to the screen, for writers and theme makers.

Material 3 has no Table component, so these guidelines come from the Guidelines tabs of Divider and Lists. A claim names its tab, and everything else is Morpheme's own. See [Overview](overview.md#not-a-material-3-component).

## For writers

- Give the `ItemList` a `name`. It is the table's caption, and a screen reader reads it first (Morpheme's own).
- Give every item a `name`. The first column shows it, linked by the item's `url` (Morpheme's own).
- Keep the `name` brief. Lists say "keep label text brief" (Lists, Guidelines tab).
- Keep the text short. Lists say to "limit supporting text to one to three lines" (Lists, Guidelines tab).
- Fill the same fields in every item. A field that some items leave empty leaves empty cells, and Lists say "Don't vary the position of elements within a list" (Lists, Guidelines tab).
- Use the same type for items that people compare. The columns are the fields that any item has (Morpheme's own), so mixing types adds columns most items leave empty.
- Give the `ItemList` a `url` when the table shows only some of the items. It becomes the "Show all" link.

Material 3 says trailing text can show "a price, count, or other details" (Lists, Guidelines tab). A table shows such values in their own columns.

## Choosing another view

A table is one way to show items. See [Collections](../../develop/collections.md#views) for the others:

- Use a [list](../list/overview.md) when each item has only a name and a line of text.
- Use cards when each item needs a large image.

## For theme makers

- Use dividers sparingly. The Divider tab says "too many divider lines will make an interface look cluttered" and "make dividers visible but not bold" (Divider, Guidelines and Overview tabs).
- The Lists tab says to limit dividers to uncontained or complex lists, "only when a stronger visual separation is necessary" (Lists, Guidelines tab). A table is uncontained, and a divider between rows is Morpheme's own choice. The Divider tab says list items with repetitive formats "may not require an inset divider" and that the margin between items is acceptable (Divider, Guidelines tab).
- Align the cells of a column the same way in every row. The Lists tab says "place supporting visuals and primary text in the same position in each list item" (Lists, Guidelines tab).
- The Lists tab says to anchor supporting visuals at the leading edge of a row (Lists, Guidelines tab), so the `icon` or `image` goes before the name.
- Follow [Specs](specs.md#tokens) for the tokens.

## Adapting to the screen

- The Lists tab says to avoid "excessively long lines of text" and to reduce "the amount of information shown at compact breakpoints" (Lists, Guidelines tab, Adaptive design).
- Which columns to hide at a compact width, and how a table scrolls, are the theme's choice. Material 3 prints nothing about them, and the choice is Morpheme's own.
- A table must never hide the name column (Morpheme's own).
