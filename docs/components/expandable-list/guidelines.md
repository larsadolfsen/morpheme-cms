# Expandable list guidelines

These guidelines say what to put in an expandable list and how it adapts to the screen, for writers and theme makers.

Material 3 has no Expandable list component, so these guidelines build on the guidance for Lists. A rule that Morpheme decided says "Morpheme's choice". See [Overview](overview.md#not-a-material-3-component).

```block
"@type": ItemList
view: expand
name: Questions
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
```

## For writers

- Give the `ItemList` a `name`. It is the accessible name of the group, and a screen reader reads it (Morpheme's choice).
- Give every item a `name` that tells people what is inside. It is all they see while the item is closed (Morpheme's choice).
- Keep the `name` brief. Keep label text brief.
- Limit the `description` to one to three lines when you can. A longer text still opens, and a long text is a reason to link to a page with the item's `url` (Morpheme's choice).
- Fill the same fields in every item, and keep them in the same position. Don't vary the position of elements within a list. Filling the same fields is Morpheme's choice.
- Order the items in a logical way, such as alphabetical or numerical.
- Give the `ItemList` a `url` when the group shows only some of the items. It becomes the "Show all" link (Morpheme's choice).

## For theme makers

- Draw each item with `<details>` and `<summary>`. Don't rebuild it with `<div>` elements and script (Morpheme's choice).
- Use the List - Expand tokens for the colors and the shapes. See [Specs](specs.md#tokens).
- Show the open state with more than a color change. The List - Expand set has an expanded container color, and a trailing icon container color that is `#FEF7FF` collapsed and `#F3EDF7` expanded. Use two visual cues to show a selected item. Applying the two-cue rule to the open state is inferred.
- Keep a closed item and an open item the same width. Open and close the text in place, so the items below move and nothing covers them (Morpheme's choice).
- Choosing whether one open item closes another is the theme's choice. Nothing is stored for it.

## Adapting to the screen

Lists adjust to the window: a list at a compact breakpoint can adjust margins, spacing or density at an expanded one, and list items reveal supporting text at expanded breakpoints. An expandable list reveals its text with the item, so these are Morpheme's choice:

- The group is one column at every width. Don't draw items side by side.
- A long `name` wraps and doesn't truncate, because the name is what people read to decide.
- A theme limits the line length of the text and doesn't let it run across a wide window. Avoid excessively long lines of text when expanding containers.

## Do and don't

These are Morpheme's choice:

- Do use it for questions and answers, or for details that few people need.
- Don't hide text that every person needs. Use a [list](../list/overview.md) so it is always visible.
- Don't put the only link to a page inside a closed item. Put it in the `url` and link it elsewhere too.
- Don't use it to compare values. Use a [table](../table/overview.md).

## Read more

- [Lists guidelines](https://m3.material.io/components/lists/guidelines) in Material Design 3: list content, order, adapting to the window and expanding items.
- [Specs](specs.md#tokens): the List - Expand tokens.
