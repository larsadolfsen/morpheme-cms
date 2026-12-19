# Breakpoints

A breakpoint is a width where a layout changes, and Morpheme has five: compact, medium, expanded, large, and extra-large

- Design for breakpoints, not for devices
- Compact is the base, and each change holds for every larger breakpoint
- At each step ask what to reveal, divide, resize, reposition, and swap
- The page frame and navigation follow the width of the window, and a block's options, items, and columns follow the width of its pane
- A block, the header, the footer, the supporting pane, and the menu each have `breakpoints`

## The five breakpoints

| Breakpoint | Width | In `rem` | Common devices |
| :--- | :--- | :--- | :--- |
| [Compact](compact.md) | Under 600px | Under `37.5rem` | A phone in portrait |
| [Medium](medium.md) | 600 to 839px | `37.5rem` to under `52.5rem` | A tablet in portrait, an unfolded foldable |
| [Expanded](expanded.md) | 840 to 1199px | `52.5rem` to under `75rem` | A phone in landscape, a tablet in landscape, a small desktop window |
| [Large](large-extra-large.md) | 1200 to 1599px | `75rem` to under `100rem` | A desktop |
| [Extra-large](large-extra-large.md) | 1600px and up | `100rem` and up | A desktop, an ultra-wide monitor |

A query writes the width in `rem`, so a person's text size setting moves the breakpoints with it. A device lands in a different breakpoint when it rotates, unfolds, or splits its screen, and the layout follows.

## Window and pane

The five widths are the same everywhere, and what they measure depends on what changes:

| What changes | Measured width | Written as |
| :--- | :--- | :--- |
| The page frame: its panes, bars, and rails | The window | `@media (width ...)` |
| Navigation: the navigation bar and the navigation rail | The window | `@media (width ...)` |
| A block's options: `componentType` and the other `breakpoints` fields | The pane that holds the block | `@container (inline-size ...)` |
| A block's items and their columns: `columnSpan` | The pane that holds the block | `@container (inline-size ...)` |

A block follows the width of its pane, because a pane can be narrower than the window. A supporting pane on a large window is a compact pane, so a card block there has the same options and the same columns as on a phone, like one or two cards per row. The same block changes the same way in the main pane and in the supporting pane. The pane declares the container and a block reads the nearest one. See [Adaptive design](../layout-overview/adaptive-design.md#inside-a-component) for the code.

Reading the pane's width is Morpheme's choice. Material 3 sets its breakpoints on the window only, and Morpheme reuses its five widths for the pane. Two things still follow the window: the page frame and navigation above, and the size an image loads at. `srcset` and `sizes` can't read a container, so see [Media](../../../develop/media.md) for how `columnSpan` sets them.

## What changes at each breakpoint

| Breakpoint | Panes | Navigation | Communication | Action |
| :--- | :--- | :--- | :--- | :--- |
| Compact | 1 | Navigation bar, or modal expanded navigation rail | Simple dialog, or full-screen dialog | Bottom sheet |
| Medium | 1, or 2 | Navigation bar, or modal expanded navigation rail | Simple dialog | Menu |
| Expanded | 1, or 2 | Modal or standard expanded navigation rail | Simple dialog | Menu |
| Large | 1, or 2 | Modal or standard expanded navigation rail | Simple dialog | Menu |
| Extra-large | 1 to 3 | Modal or standard expanded navigation rail | Simple dialog | Menu |

## Design across breakpoints

Design compact first, then ask five questions at each larger breakpoint:

1. **What should be revealed?** Show what was hidden, like the navigation rail or a second pane. More space isn't only a bigger version of the same thing
2. **How should the screen be divided?** One pane on compact and medium, two on expanded and large, and three on extra-large at most
3. **What should be resized?** Cards, feeds, lists, and panes grow, and the lines of text keep to 40 to 60 characters
4. **What should be repositioned?** Reflow content, add a column, or move an action from the bottom edge to the leading edge. Keep controls where a thumb or a pointer reaches them
5. **What should be swapped?** Swap one component for a functionally equal one, like a navigation bar for a navigation rail. Never swap a button for a chip

| Swap | Compact | Medium | Expanded |
| :--- | :--- | :--- | :--- |
| Navigation | Navigation bar | Collapsed navigation rail | Collapsed navigation rail |
| Navigation | Modal expanded navigation rail | Modal expanded navigation rail | Standard expanded navigation rail |
| Communication | Basic or full-screen dialog | Basic dialog | Basic dialog |
| Supplemental choice | Bottom sheet | Menu | Menu |

## Block breakpoints

The widths below are the width of the block's pane, not of the window. A block's `componentType`, `columnSpan`, `cardMedia`, `listMedia`, `scrollEffect`, and `numberOfItemsShown` set what a compact window shows, and `breakpoints` holds only the changes. A change starts at its breakpoint and holds for every larger one until a later change replaces it. A change to a smaller breakpoint therefore reaches every larger one that has not changed the same field.

A block that shows a list at compact, filled cards from medium, and a data table from expanded, as JSON in the `data` column of its row. Its entries are left out:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "StandardList",
  "breakpoints": {
    "medium": {
      "componentType": "FilledCard",
      "columnSpan": 4
    },
    "expanded": {
      "componentType": "DataTable"
    }
  }
}
```

- **Compact:** a list
- **Medium:** filled cards, two to a row
- **Expanded, large, and extra-large:** a data table

The data stays the same, because every component reads the same entries.

## Header, footer, and supporting pane

The header, footer, and supporting pane globals, and the menu, have `breakpoints` too, with the same rule: compact is the base, and `breakpoints` holds only the changes. Their breakpoints are the window's, because they are part of the page frame and its navigation. The blocks inside them follow their own pane. A change can set the global's `componentType` and its `text`, and the header's `scrollBehavior` and `readingProgress`. On the menu, a change can set `nesting`, `tabs`, and `openFrom`. A change to `text` replaces the whole text from that breakpoint up, so a larger window can place other blocks. A header with a small app bar at compact and a medium flexible app bar from medium, with an extra block from medium:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "text": "::block{#b2k5}",
  "breakpoints": {
    "medium": {
      "componentType": "MediumFlexibleAppBar",
      "text": "::block{#b2k5}\n\n::block{#b3n8}"
    }
  }
}
```

The supporting pane shows only on a layout that has `supportingPane: true`. See [Layouts](../../../develop/content-types.md#layouts).

## Read more

- [Compact](compact.md), [Medium](medium.md), [Expanded](expanded.md), and [Large and extra-large](large-extra-large.md), the guidance for each breakpoint
- [Data model](../../../develop/data-model.md), for the [fields Morpheme adds to schema.org](../../../develop/data-model.md#deviations-from-schemaorg), like `breakpoints`
- [Adaptive design](../layout-overview/adaptive-design.md), for how components adapt inside a pane
- [Block](../../../develop/blocks.md), for the `breakpoints` field
- [Size-aware styling](https://developer.chrome.com/docs/modern-web-guidance), in Google's Modern Web Guidance, for container queries
- [Breakpoints](https://m3.material.io/foundations/layout/breakpoints) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Height breakpoints, which Material 3 offers on Android and which a site doesn't use
- The name of the container each pane declares, and the tokens a block reads from it

## Open questions

None.
