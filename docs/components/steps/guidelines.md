# Steps guidelines

These guidelines say what to put in steps and how steps adapt to the screen, for writers and theme makers.

Material 3 has no Steps component, so these guidelines come from the Guidelines tabs of Lists and Divider. A claim names its tab, and everything else is Morpheme's own. See [Overview](overview.md#not-a-material-3-component).

## For writers

- Give the `ItemList` a `name`. It is the accessible name of the list, and a screen reader reads it first (Morpheme's own).
- Put the steps in the order people do them. The list numbers them, so don't write a number in a `name` (Morpheme's own).
- Give every step a `name`, and keep it brief. Lists say "keep label text brief" (Lists, Guidelines tab).
- Keep the `description` short. Lists say to "limit supporting text to one to three lines" (Lists, Guidelines tab).
- Write every step the same way. Lists say "Don't vary the position of elements within a list" (Lists, Guidelines tab), and the same shape in each step makes the steps easy to scan.
- Give a step a `url` only when the link helps people do that step.

## Choosing another view

Steps are one way to show items. See [Collections](../../develop/collections.md#views) for the others:

- Use a [list](../list/overview.md) when the order doesn't matter.
- Use a [table](../table/overview.md) when people compare values across items.

## For theme makers

- Anchor the number at the leading edge of the step. Lists say "place supporting visuals, like thumbnails, at the leading edge of a row to improve scannability" (Lists, Guidelines tab).
- Place the number and the text in the same position in every step. Lists say "place supporting visuals and primary text in the same position in each list item" (Lists, Guidelines tab).
- Keep the line quiet. The Divider tab says "make dividers visible but not bold" (Divider, Overview tab), and it says to use dividers "to group things, not separate individual items" (Divider, Overview tab). The line between the numbers joins the steps into one sequence, and using the Divider for that is inferred.
- Don't draw a line after the last step (Morpheme's own).
- Follow [Specs](specs.md#tokens) for the tokens.

## Adapting to the screen

- The Lists tab says to avoid "excessively long lines of text" and to reduce "the amount of information shown at compact breakpoints" (Lists, Guidelines tab, Adaptive design).
- Steps stay in one column at every width. The column's maximum width is the theme's choice. Material 3 prints nothing about it, and the choice is Morpheme's own.
- The number and the line stay at the leading edge, and the text wraps beside them (Morpheme's own).
