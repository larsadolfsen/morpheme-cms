# Steps guidelines

These guidelines say what to put in steps and how steps adapt to the screen, for writers and theme makers.

Material 3 has no Steps component, so these guidelines build on the guidance of Lists and Divider, and everything else is Morpheme's choice. See [Overview](overview.md#not-a-material-3-component).

## For writers

- Give the `ItemList` a `name`. It is the accessible name of the list, and a screen reader reads it first (Morpheme's choice).
- Put the steps in the order people do them. The list numbers them, so don't write a number in a `name` (Morpheme's choice).
- Give every step a `name`, and keep it brief, as Material 3 asks for label text in lists.
- Keep the `description` short, at most one to three lines, as Material 3 asks for supporting text in lists.
- Write every step the same way. Material 3 says not to vary the position of elements within a list, and the same shape in each step makes the steps easy to scan.
- Give a step a `url` only when the link helps people do that step.

## Choosing another view

Steps are one way to show items. See [Collections](../../develop/collections.md#views) for the others:

- Use a [list](../list/overview.md) when the order doesn't matter.
- Use a [table](../table/overview.md) when people compare values across items.

## For theme makers

- Anchor the number at the leading edge of the step. Place supporting visuals, like thumbnails, at the leading edge of a row to improve scannability.
- Place the number and the text in the same position in every step. Place supporting visuals and primary text in the same position in each list item.
- Keep the line quiet. Make dividers visible but not bold, and use them to group things, not separate individual items. The line between the numbers joins the steps into one sequence, and using the Divider for that is inferred.
- Don't draw a line after the last step (Morpheme's choice).
- Follow [Specs](specs.md#tokens) for the tokens.

## Adapting to the screen

- Avoid excessively long lines of text, and reduce the amount of information shown at compact breakpoints.
- Steps stay in one column at every width. The column's maximum width is the theme's choice. Material 3 says nothing about it, and that choice is Morpheme's.
- The number and the line stay at the leading edge, and the text wraps beside them (Morpheme's choice).

## Read more

- [Overview](overview.md#not-a-material-3-component): why steps are not a Material 3 component.
- [Specs](specs.md#tokens): the tokens a theme follows.
- [Collections](../../develop/collections.md#views): the other views of an `ItemList`.
- [List](../list/overview.md) and [Table](../table/overview.md): the views to use when the order doesn't matter or when people compare values.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: how to write and place list text and visuals, and how lists adapt.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: how to use the line between items.
