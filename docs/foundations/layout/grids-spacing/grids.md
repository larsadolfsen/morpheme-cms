# Grids and spacing

The layout grid has 4 columns on compact, 8 on medium and expanded, and 12 on large and extra-large, and a block says how many columns each entry spans

- Place bars and rails first, then the panes
- `columnSpan` sets how many columns an entry is wide, and the entries in a row follow from it
- An entry is never wider than the grid
- Margins are 16px on compact and 24px from medium, and the spacer between panes is 24px

## Place the grid

1. Start with the columns for the breakpoint. Their count, width, and gap change as the window grows
2. Place the bars and rails nearest the edge of the window
3. Place the panes in the space that's left
4. Place each block in a pane, with `columnSpan`

## Column span

Most components place their entries on the column grid. `columnSpan` sets how many grid columns each entry is wide, and the number of entries in a row follows from it. The grid is the window's, and a block counts the columns its pane covers, not the pane's width in pixels:

| Pane | Compact | Medium and expanded | Large and extra-large |
| :--- | :--- | :--- | :--- |
| A pane that fills the window, like the page's text or a front-page section | 4 | 8 | 12 |
| The text beside a supporting pane | 4 | 4 | 8 |
| The supporting pane | 4 | 4 | 4 |

A block that covers fewer columns than its pane counts the fewer, like a block of 4 columns in a pane of 8.

| `columnSpan` | Pane of 4 columns | Pane of 8 columns | Pane of 12 columns |
| :--- | :--- | :--- | :--- |
| 4 | 1 per row | 2 per row | 3 per row |
| 2 | 2 per row | 4 per row | 6 per row |

- **Default:** without `columnSpan`, the component's default applies. A card is 4 columns wide, and a list row is the full width. Each component page gives its default
- **Set by the component:** a component sets its default width, if it has one. A theme can change that default with the component's token, like `--mo-comp-card-column-span`, and a block's own `columnSpan` wins over both. A button has none, because its width follows its content
- **Never wider than the grid:** in a pane of 4 columns, an entry 6 columns wide fills the 4 columns
- **Vertical list:** one entry per row, at full width
- **Not used:** a carousel, a data table, steps, and a button group ignore `columnSpan`. A carousel scrolls its entries in one row, a button group sizes its buttons to their labels, and a data table and steps keep their own structure. They keep the value, so it comes back when you change back. Steps will use it after a redesign
- **In the editor:** a writer chooses how many entries sit in a row, and the CMS stores the width that gives it
- **Filter chips:** a block on the grid can show its entries' tags or categories as [filter chips](../../../components/chip/filter.md) above the entries. Choosing one narrows the block to the entries with that tag or category, on the same page. `filterBy` sets which: `keywords` or `category`. Without it, the block shows no filter chips. Filtering by tag and category is core

## Margins and spacer

| Breakpoint | Margin | Spacer between panes |
| :--- | :--- | :--- |
| Compact | 16px | None, with one pane |
| Medium, expanded, large, and extra-large | 24px | 24px |

## Rulers

A ruler is a line that content aligns to, so the same things line up on every page:

- **Margin ruler:** the edge of the content. A theme can set it narrower or wider, and a full-width image can ignore it
- **Bar and safety ruler:** the edge of the usable space, next to the system controls. See [Bars](../scaffold/bars.md#safety-region)
- **Title ruler:** where an app bar's title starts
- **Content rulers:** where headlines, carousels, and the rest of the content start

## Example

A block of cards that spans 4 columns, so it shows one per row on compact and two per row on medium and expanded:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "FilledCard",
  "columnSpan": 4
}
```

## Read more

- [Overview](overview.md), [Spacing](spacing.md), and [Density](density.md), the other pages of this section
- [Breakpoints](../breakpoints/overview.md), for the five widths
- [Media](../../../develop/media.md), for how `columnSpan` sets the sizes of an image
- [Grids](https://m3.material.io/foundations/layout/grids-spacing/grids) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- The names of the tokens and classes for the grid's columns, margin, and spacer

## Open questions

None.
