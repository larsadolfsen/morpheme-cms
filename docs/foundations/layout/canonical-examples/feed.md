# Canonical layout examples

A feed arranges cards or list items in a grid for quick browsing of a lot of content, and it adds columns as the window grows

- One column on compact, more columns from medium
- Entries can have different sizes, and their order follows their position
- A feed reflows when the space changes
- On a site, a feed is an `ItemList` block on the column grid

## Divide the space

A feed's entries share the pane's columns, and a wider entry spans more of them. Size and position show how entries relate, like a large card for the lead story and small ones beside it. Entries reflow when a person rotates the device, unfolds it, or resizes the window.

## Across breakpoints

| Breakpoint | Columns | Entries |
| :--- | :--- | :--- |
| Compact | 1 | Stack vertically, each at the pane's full width |
| Medium | 2 | Entries of different widths split across columns |
| Expanded, large, and extra-large | More than medium, where there's room | Columns grow in number or in width |

`columnSpan` and `breakpoints` set this. See [Grids](../grids-spacing/grids.md#column-span) and [Block breakpoints](../breakpoints/overview.md#block-breakpoints).

## Example

A feed of filled cards that is 1 column on compact, 2 on medium, and 3 from large:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "FilledCard",
  "columnSpan": 4
}
```

## Read more

- [Overview](overview.md), [List-detail](list-detail.md), and [Supporting pane](supporting-pane.md), the other pages of this section
- [Card](../../../components/card/overview.md), [List](../../../components/list/overview.md), and [Carousel](../../../components/carousel/overview.md), for the components a feed holds
- [Feed](https://m3.material.io/foundations/layout/canonical-examples/feed) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
