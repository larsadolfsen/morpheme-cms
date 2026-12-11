# Table guidelines

These guidelines say what to put in a table and how a table adapts to the screen, for writers and theme makers.

Material 3 has no Table component, so these guidelines build on the guidance of Divider and Lists, and everything else is Morpheme's choice. See [Overview](overview.md#not-a-material-3-component).

## For writers

- Give the `ItemList` a `name`. It is the table's caption, and a screen reader reads it first (Morpheme's choice).
- Give every item a `name`. The first column shows it, linked by the item's `url` (Morpheme's choice).
- Keep the `name` brief, as Material 3 asks for label text in lists.
- Keep the text short, at most one to three lines, as Material 3 asks for supporting text in lists.
- Fill the same fields in every item. A field that some items leave empty leaves empty cells, and Material 3 says not to vary the position of elements within a list.
- Use the same type for items that people compare. The columns are the fields that any item has (Morpheme's choice), so mixing types adds columns most items leave empty.
- Give the `ItemList` a `url` when the table shows only some of the items. It becomes the "Show all" link.

Material 3 says trailing text can show a price, a count or other details. A table shows such values in their own columns.

## Choosing another view

A table is one way to show items. See [Collections](../../develop/collections.md#views) for the others:

- Use a [list](../list/overview.md) when each item has only a name and a line of text.
- Use cards when each item needs a large image.

## For theme makers

- Use dividers sparingly. Too many divider lines make an interface look cluttered, and dividers should be visible but not bold.
- Limit dividers to uncontained or complex lists, and use them only when a stronger visual separation is necessary. A table is uncontained, and a divider between rows is Morpheme's choice. List items with repetitive formats may not require an inset divider, and the margin between items is acceptable.
- Align the cells of a column the same way in every row. Place supporting visuals and primary text in the same position in each list item.
- Anchor supporting visuals at the leading edge of a row, so the `icon` or `image` goes before the name.
- Follow [Specs](specs.md#tokens) for the tokens.

## Adapting to the screen

- Avoid excessively long lines of text, and reduce the amount of information shown at compact breakpoints.
- Which columns to hide at a compact width, and how a table scrolls, are the theme's choice. Material 3 says nothing about them, and that choice is Morpheme's.
- A table must never hide the name column (Morpheme's choice).

## Read more

- [Overview](overview.md#not-a-material-3-component): why a table is not a Material 3 component.
- [Specs](specs.md#tokens): the tokens a theme follows.
- [Collections](../../develop/collections.md#views): the other views of an `ItemList`.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: how to use the line between rows.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: how to write and place list text and visuals, and how lists adapt.
