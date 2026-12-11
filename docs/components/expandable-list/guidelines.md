# Expandable list guidelines

These guidelines say what to put in an expandable list and how it adapts to the screen, for writers and theme makers.

Material 3 has no Expandable list component, so these guidelines come from the Guidelines tab of Lists. A claim names its tab, and everything else is Morpheme's own. See [Overview](overview.md#not-a-material-3-component).

```block
"@type": ItemList
view: expand
name: Questions
itemListElement:
  - name: Can I use my own domain?
    description: Yes. Add it in the site's settings and point its DNS to Morpheme.
```

## For writers

- Give the `ItemList` a `name`. It is the accessible name of the group, and a screen reader reads it (Morpheme's own).
- Give every item a `name` that tells people what is inside. It is all they see while the item is closed (Morpheme's own).
- Keep the `name` brief. Lists say "keep label text brief" (Lists, Guidelines tab).
- Limit the `description` to one to three lines when you can. Lists say "limit supporting text to one to three lines" (Lists, Guidelines tab). A longer text still opens, and a long text is a reason to link to a page with the item's `url` (Morpheme's own).
- Fill the same fields in every item, and keep them in the same position. Lists say "Don't vary the position of elements within a list" (Lists, Guidelines tab). Filling the same fields is Morpheme's own.
- Order the items in a logical way, such as alphabetical or numerical. Lists say to order list items that way (Lists, Overview tab).
- Give the `ItemList` a `url` when the group shows only some of the items. It becomes the "Show all" link (Morpheme's own).

## For theme makers

- Draw each item with `<details>` and `<summary>`. Don't rebuild it with `<div>` elements and script (Morpheme's own).
- Use the List - Expand tokens for the colors and the shapes. See [Specs](specs.md#tokens).
- Show the open state with more than a color change. The List - Expand set has an expanded container color, and a trailing icon container color that is `#FEF7FF` collapsed and `#F3EDF7` expanded (Lists, Specs tab, List - Expand). The Lists tab says "Use two visual cues" to show a selected item (Lists, Accessibility tab). Applying the two-cue rule to the open state is inferred.
- Keep a closed item and an open item the same width. Open and close the text in place, so the items below move and nothing covers them (Morpheme's own).
- Choosing whether one open item closes another is the theme's choice. Nothing is stored for it.

## Adapting to the screen

The Lists tab prints that lists adjust to the window: a list at a compact breakpoint can adjust margins, spacing or density at an expanded one, and "List items reveal supporting text at expanded breakpoints" (Lists, Guidelines tab). An expandable list reveals its text with the item, so these are Morpheme's own rules:

- The group is one column at every width. Don't draw items side by side.
- A long `name` wraps and doesn't truncate, because the name is what people read to decide.
- A theme limits the line length of the text and doesn't let it run across a wide window. The Lists tab says to avoid "excessively long lines of text when expanding containers" (Lists, Guidelines tab).

## Do and don't

These are Morpheme's own:

- Do use it for questions and answers, or for details that few people need.
- Don't hide text that every person needs. Use a [list](../list/overview.md) so it is always visible.
- Don't put the only link to a page inside a closed item. Put it in the `url` and link it elsewhere too.
- Don't use it to compare values. Use a [table](../table/overview.md).
