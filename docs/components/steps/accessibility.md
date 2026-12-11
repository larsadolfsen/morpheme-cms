# Steps accessibility

The Steps accessibility page says what the base theme guarantees and what a theme must keep, so that every person can follow the steps in order.

Material 3 has no Steps component, so this page comes from the Accessibility tabs of Lists and Divider. A claim names its tab, and everything else is Morpheme's own. See [Overview](overview.md#not-a-material-3-component).

## What Material 3 says

- People should be able to "navigate to a list item" with assistive technology (Lists, Accessibility tab).
- Dividers "are decorative elements, which have no contrast minimums" (Divider, Accessibility tab).
- A list item's label text and supporting text are used for its accessibility label (Lists, Accessibility tab).
- The Lists tab says to "use two visual cues" and not rely on color alone to show a selection (Lists, Accessibility tab). Steps have no selection.

## Keyboard

Steps are a native HTML `<ol>`, and the keyboard follows native elements (Morpheme's own):

- Tab moves focus to each link in the steps, in reading order, and then out of them. Enter follows the focused link.
- A screen reader moves through the list items with its own list commands.

The steps borrow the measurements, colors and states of a list item, and not its interaction model. For a list with one action in each item, the Lists tab says that the arrow keys move between items and wrap, and that Space or Enter activates the focused item (Lists, Accessibility tab). That is how a list works, and it doesn't apply to steps: the steps are an ordered list, and arrow-key navigation would fight the list commands of a screen reader.

## What the base theme guarantees

These are Morpheme's own statements about the target:

- The steps are a native `<ol>`, so a screen reader announces a list, its number of items and each item's position.
- The `ItemList`'s `name` is the `aria-label` of the `<ol>`, so the list has an accessible name.
- The number before a step is not in the markup. It comes from the list's own numbering.
- The line between the numbers is decorative. It is not in the markup and no assistive technology announces it.
- The heading of an item with a `url` is a native link, so Tab, Enter and the pointer work without script.
- The "Show all" link after the steps is a native link.

## What a theme must keep

- The `<ol>` and its `<li>` elements. Don't draw the steps with `<div>` elements.
- The `aria-label` from the `ItemList`'s `name`.
- The order of the steps, in the markup and on the screen. A layout that puts the steps in another visual order than the markup breaks the numbering (Morpheme's own).
- A visible focus indicator on every link, with the color `--mo-list-focus-indicator-color` or a color with the same contrast.
- Text and background colors that keep their contrast, including the number on its avatar color. The Divider tab says dividers have no contrast minimum, and text and the number do (Morpheme's own).
- A pointer target of at least 48x48dp for each link (Lists, Specs tab, Slot accessibility). This is the tab's rule for slots, and applying it to steps is inferred.
- A way to tell that the steps are a list. Check that a screen reader announces the list and its items after any change to the markers (Morpheme's own).
