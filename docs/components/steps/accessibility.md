# Steps accessibility

The Steps accessibility page says what the base theme guarantees and what a theme must keep, so that every person can follow the steps in order.

Material 3 has no Steps component, so this page builds on the accessibility guidance of Lists and Divider, and everything else is Morpheme's choice. See [Overview](overview.md#not-a-material-3-component).

## What Material 3 says

- People should be able to navigate to a list item with assistive technology.
- Dividers are decorative elements and have no contrast minimum.
- A list item's label text and supporting text are used for its accessibility label.
- Use two visual cues, and don't rely on color alone to show a selection. Steps have no selection.

## Keyboard

Steps are a native HTML `<ol>`, and the keyboard follows native elements (Morpheme's choice):

- Tab moves focus to each link in the steps, in reading order, and then out of them. Enter follows the focused link.
- A screen reader moves through the list items with its own list commands.

The steps borrow the measurements, colors and states of a list item, and not its interaction model. For a list with one action in each item, the arrow keys move between items and wrap, and Space or Enter activates the focused item. That is how a list works, and it doesn't apply to steps: the steps are an ordered list, and arrow-key navigation would fight the list commands of a screen reader.

## What the base theme guarantees

These are Morpheme's choices for the target:

- The steps are a native `<ol>`, so a screen reader announces a list, its number of items and each item's position.
- The `ItemList`'s `name` is the `aria-label` of the `<ol>`, so the list has an accessible name.
- The number before a step is not in the markup. It comes from the list's own numbering.
- The line between the numbers is decorative. It is not in the markup and no assistive technology announces it.
- The heading of an item with a `url` is a native link, so Tab, Enter and the pointer work without script.
- The "Show all" link after the steps is a native link.

## What a theme must keep

- The `<ol>` and its `<li>` elements. Don't draw the steps with `<div>` elements.
- The `aria-label` from the `ItemList`'s `name`.
- The order of the steps, in the markup and on the screen. A layout that puts the steps in another visual order than the markup breaks the numbering (Morpheme's choice).
- A visible focus indicator on every link, with the color `--mo-list-focus-indicator-color` or a color with the same contrast.
- Text and background colors that keep their contrast, including the number on its avatar color. Dividers have no contrast minimum, and text and the number do (Morpheme's choice).
- A pointer target of at least 48x48dp for each link. This is the Material 3 rule for slots, and applying it to steps is inferred.
- A way to tell that the steps are a list. Check that a screen reader announces the list and its items after any change to the markers (Morpheme's choice).

## Read more

- [Overview](overview.md#not-a-material-3-component): why steps are not a Material 3 component.
- [Specs](specs.md): the tokens, states and measurements the steps take.
- [Guidelines](guidelines.md): what to put in steps and how they adapt.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the list item's accessibility guidance, keyboard behavior and slot target size.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: the line between items and its accessibility guidance.
