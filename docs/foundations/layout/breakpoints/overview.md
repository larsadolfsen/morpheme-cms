# Breakpoints

A breakpoint is a width where a layout changes, and Morpheme has five: compact, medium, expanded, large, and extra-large

- Design for breakpoints, not for devices
- Compact is the base, and each change holds for every larger breakpoint
- At each step ask what to reveal, divide, resize, reposition, and swap
- The page frame and navigation follow the width of the window, and a block follows the grid columns it covers
- A block, the header and its app bars, the footer, and the supporting pane each have `breakpoints`

## The five breakpoints

| Breakpoint | Width | In `rem` | Common devices |
| :--- | :--- | :--- | :--- |
| [Compact](compact.md) | Under 600px | Under `37.5rem` | A phone in portrait |
| [Medium](medium.md) | 600 to 839px | `37.5rem` to under `52.5rem` | A tablet in portrait, an unfolded foldable |
| [Expanded](expanded.md) | 840 to 1199px | `52.5rem` to under `75rem` | A phone in landscape, a tablet in landscape, a small desktop window |
| [Large](large-extra-large.md) | 1200 to 1599px | `75rem` to under `100rem` | A desktop |
| [Extra-large](large-extra-large.md) | 1600px and up | `100rem` and up | A desktop, an ultra-wide monitor |

A query writes the width in `rem`, so a person's text size setting moves the breakpoints with it. A device lands in a different breakpoint when it rotates, unfolds, or splits its screen, and the layout follows.

## Window and columns

The five widths are the same everywhere, and what they measure depends on what changes:

| What changes | Measured by | Written as |
| :--- | :--- | :--- |
| The page frame: its panes, bars, and rails | The width of the window | `@media (width ...)` |
| Navigation: the navigation bar, the navigation rail, and a Tabs block that shows a menu | The width of the window | `@media (width ...)` |
| A block's options (`breakpoints`) and its items (`columnSpan`) | The grid columns the block covers | The block's column count, never a width |
| The side a card's image or video sits on (`mediaPlacement`) | The width of the window | `@media (width ...)` |

A block counts the grid columns it covers: 4, 8, or 12. That is the pane's count, unless the block covers fewer, like a block of 4 columns in a pane of 8. It doesn't read a pixel width and doesn't use container queries. A block's `breakpoints` use the same count, except for `mediaPlacement`: 4 columns behave as compact, 8 as medium, and 12 as large. A supporting pane covers 4 columns, so a card block there behaves as compact, even on a large window, and shows one or two cards per row as on a phone. See [Grids](../grids-spacing/grids.md#column-span) for the columns each pane covers.

Counting columns is Morpheme's choice. A block has three steps, not five: expanded and extra-large can't be told apart inside a block, because medium and expanded both have 8 columns and large and extra-large both have 12. A block's `breakpoints` therefore hold `medium` and `large`, except for `mediaPlacement`. The page frame, navigation, header, footer, and supporting pane keep all five. The size an image loads at still follows the window: `srcset` and `sizes` can't read a block's columns, so see [Media](../../../develop/media.md) for how `columnSpan` sets them.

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

A block's breakpoints are its [column counts](#window-and-columns), not the window's widths. A block's `componentType`, `columnSpan`, `cardMedia`, `listMedia`, `scrollEffect`, and `numberOfItemsShown` set what a block of 4 columns shows, and `breakpoints` holds only the changes, under `medium` and `large`. A change starts at its breakpoint and holds for every larger one until a later change replaces it. A change to a smaller step therefore reaches every larger one that has not changed the same field.

[`mediaPlacement`](../../../components/card/data.md#media-at-the-side) follows the window's width instead. The media of a card can sit at the side only from expanded, 840px and up, so its changes are held under `expanded`, `large`, and `extraLarge`.

A block that shows a list at compact, filled cards from medium, and a data table from large, as JSON in the `data` column of its row. Its entries are left out:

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
    "large": {
      "componentType": "DataTable"
    }
  }
}
```

- **Compact, with 4 columns:** a list
- **Medium, with 8 columns:** filled cards, two to a row
- **Large, with 12 columns:** a data table

The data stays the same, because every component reads the same entries.

## Header, footer, and supporting pane

The header and its app bars, and the footer and supporting pane globals have `breakpoints` too, with the same rule: compact is the base, and `breakpoints` holds only the changes. Unlike other blocks', theirs are the window's, with all five breakpoints, because they are part of the page frame and its navigation. The blocks inside them count their own columns, except a [Tabs block that shows a menu](../../../develop/blocks/tabs/data.md#breakpoints), which is navigation. A change to a text, like a global's `text` or an app bar's `center`, replaces the whole text from that breakpoint up, so a larger window can place other blocks. See what a change can set on the [header and app bar](../../../components/app-bar/data.md#breakpoints).

An app bar that is small at compact and medium flexible from medium, with an extra button from medium:

```json
{
  "@type": "WebPageElement",
  "@id": "a2k9",
  "componentType": "SmallAppBar",
  "trailing": "::block{#b2k5}",
  "breakpoints": {
    "medium": {
      "componentType": "MediumFlexibleAppBar",
      "trailing": "::block{#b2k5}\n\n::block{#b3n8}"
    }
  }
}
```

The supporting pane shows only on a layout that has `supportingPane: true`. See [Layouts](../../../data/pages-and-posts.md#layouts).

## Read more

- [Compact](compact.md), [Medium](medium.md), [Expanded](expanded.md), and [Large and extra-large](large-extra-large.md), the guidance for each breakpoint
- [Data model](../../../data/overview.md), for the [fields Morpheme adds to schema.org](../../../data/schema-org-differences.md#deviations-from-schemaorg), like `breakpoints`
- [Adaptive design](../layout-overview/adaptive-design.md), for how components adapt inside a pane
- [Block](../../../develop/blocks.md), for the `breakpoints` field
- [Breakpoints](https://m3.material.io/foundations/layout/breakpoints) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Height breakpoints, which Material 3 offers on Android and which a site doesn't use
- The name of the container each pane declares, and the tokens a block reads from it

## Open questions

None.
