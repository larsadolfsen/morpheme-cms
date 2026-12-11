# Table accessibility

The Table accessibility page says what the base theme guarantees and what a theme must keep, so that every person can read and use a table.

Material 3 has no Table component, so this page builds on the accessibility guidance of Divider and Lists, and everything else is Morpheme's choice. See [Overview](overview.md#not-a-material-3-component).

## What Material 3 says

- People should be able to navigate to a list item with assistive technology.
- Dividers are decorative elements and have no contrast minimum.
- A list item's label text and supporting text are used for its accessibility label, and the label is typically the same as the label text and supporting text.
- Slots are not accessible by default. Use standard padding, make the target size at least 48x48dp and don't add interactive elements that make a list item hard to navigate for people using screen readers.

## Keyboard

A table is a native HTML table, and its keyboard follows the table's own semantics (Morpheme's choice):

- Tab moves focus to each link in the table, in reading order, and then out of it. Enter follows the focused link.
- A screen reader moves through the cells with its own table commands.

A table borrows the measurements, colors and states of a list item, and not its interaction model. For a list with one action in each item, Tab moves focus to the first list item, the last list item or outside the list, the arrow keys move between items and wrap, and Space or Enter activates the focused item. That is how a list works, and it doesn't apply to a table: arrow-key navigation would fight the table commands of a screen reader.

## What the base theme guarantees

These are Morpheme's choices for the target:

- A table is a native `<table>` with a `<caption>`, so a screen reader announces its name, its columns and its rows.
- Each column header is a `<th scope="col">`, and each name cell is a `<th scope="row">`, so a screen reader announces the item's name with each value.
- The name of an item with a `url` is a native link, so Tab, Enter and the pointer work without script.
- An empty cell is empty, and the column header still names it.
- The `icon` and the `image` before the name have an empty `alt` or `aria-hidden`, because the name already names the item.
- The "Show all" link after the table is a native link.
- A row divider is a border, so no assistive technology announces it.

## What a theme must keep

- The `<caption>`, the `<th>` elements and their `scope`. Don't draw the table with `<div>` elements.
- A visible focus indicator on every link, with the color `--mo-list-focus-indicator-color` or a color with the same contrast.
- Text and background colors that keep their contrast. Dividers have no contrast minimum, and text does (Morpheme's choice).
- A pointer target of at least 48x48dp for each link. This is the Material 3 rule for slots, and applying it to a table is inferred.
- A way to reach every column on a narrow screen. Don't cut a column off without a way to scroll to it (Morpheme's choice).
- Information that doesn't depend on color alone. Don't rely on color as the only visual cue for selection. A table has no selection, and the rule is kept for hover and focus (inferred).

## Read more

- [Overview](overview.md#not-a-material-3-component): why a table is not a Material 3 component.
- [Specs](specs.md): the tokens, states and measurements the table takes.
- [Guidelines](guidelines.md): what to put in a table and how it adapts.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: the line between rows and its accessibility guidance.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the list item's accessibility guidance, keyboard behavior and slot target size.
