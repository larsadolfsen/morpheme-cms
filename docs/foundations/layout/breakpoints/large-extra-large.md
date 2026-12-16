# Breakpoints

Large layouts are for windows from 1200 to 1599px wide, and extra-large layouts for 1600px and up, which suit laptops and desktops

- Two panes are recommended, and extra-large can have a third
- A fixed pane is 412px
- An expanded navigation rail suits extra-large windows
- Mind the line length, because text gets very wide

## Navigation

Use a navigation rail, collapsed or expanded, depending on how much content there is. An expanded rail suits an extra-large window, where there is room. Collapse it when space is needed or on pages deeper in the site. Put sorting, filtering, and secondary navigation in tabs inside the pane.

## Panes

- **Two panes:** recommended. In a fixed-and-flexible layout the fixed pane is 412px. In a split pane the spacer stays centered, even with an expanded rail, because the rail takes its width from the first pane
- **Single pane:** only for dense content or media
- **Third pane:** extra-large only, with a standard side sheet. The rail can stay, collapse, or hide. A side sheet is at most 400px, a little under a fixed pane. Never use more than three panes

## Spacing

Margins and the spacer between panes are 24px. The grid has 12 columns.

## Special considerations

A large or extra-large layout must change to a smaller one when the product enters split-screen or the window is resized. Keep the text between 40 and 60 characters a line, with `max-inline-size` in `ch`, so a wide window doesn't stretch it.

Some sites need no large or extra-large breakpoint, so a site chooses which to design for.

## Example

A block that is a list at compact and a data table from large, at 12 columns:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "StandardList",
  "breakpoints": {
    "large": { "componentType": "DataTable" }
  }
}
```

## Read more

- [Overview](overview.md), [Compact](compact.md), [Medium](medium.md), and [Expanded](expanded.md), the other pages of this section
- [Side sheet](../../../components/side-sheet/standard.md), for the third pane
- [Large and extra-large](https://m3.material.io/foundations/layout/breakpoints/large-extra-large) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Whether the text's measure is a token, and its name

## Open questions

None.
