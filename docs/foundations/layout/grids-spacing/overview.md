# Grids and spacing

Grids and spacing place content on columns, group related things, and set how much is on screen at once

- The grid has 4, 8, or 12 columns, by breakpoint
- Spacing groups related content and draws the eye to what matters
- Density lets a person see more at once, and never changes on its own
- Spacing comes from the `--mo-ref-space-*` tokens, never a literal value

## Pages

| Page | Answers |
| :--- | :--- |
| [Grids](grids.md) | How are columns placed, and how wide is a block? |
| [Spacing](spacing.md) | How does space group content and set emphasis? |
| [Density](density.md) | How can a person fit more on screen? |

## Example

A block of cards that is 4 columns wide in a grid of 8, which is two to a row on medium and expanded:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "FilledCard",
  "columnSpan": 4
}
```

## Read more

- [Layout overview](../layout-overview/overview.md), for where the grid sits in a layout
- [Spacing](../../../styles/spacing.md), for every spacing token and its value
- [Grids and spacing](https://m3.material.io/foundations/layout/grids-spacing) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
