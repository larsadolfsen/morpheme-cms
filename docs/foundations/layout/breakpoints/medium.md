# Breakpoints

A medium layout is for windows from 600 to 839px wide, and it is usually one pane

- One pane is recommended, and two panes suit content with little information in it
- A collapsed navigation rail beside a single pane, or a navigation bar with two panes
- Margins and the spacer are 24px
- Keep key actions out of the top quarter of a handheld tablet

## Navigation

Beside a single pane, use a navigation rail. With two panes, use a navigation bar, so the panes use the full width. The rail can be hidden on a secondary destination as long as a back button reaches the primary one.

## Panes

- **Single pane:** recommended, because the width is limited
- **Two panes:** each is 50% of the window, with no custom widths. Use them for content with little information, like settings. A drag handle can fold a pane to the full width

## Spacing

Margins and the spacer between panes are 24px. The grid has 8 columns.

## Special considerations

A medium layout must change to compact or expanded when a foldable folds, a tablet rotates, a product enters split-screen, or a window is resized.

- **Reachability:** on a tablet held in landscape, the top quarter of the screen is hard to reach. Keep few controls there
- **Bottom edge:** don't put the main action too close to the bottom edge, where larger hands struggle

## Example

A block that is a list at compact and filled cards from medium, two to a row:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "StandardList",
  "breakpoints": {
    "medium": { "componentType": "FilledCard", "columnSpan": 4 }
  }
}
```

## Read more

- [Overview](overview.md), [Compact](compact.md), [Expanded](expanded.md), and [Large and extra-large](large-extra-large.md), the other pages of this section
- [Panes](../scaffold/panes.md), for single and two-pane layouts
- [Medium](https://m3.material.io/foundations/layout/breakpoints/medium) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
