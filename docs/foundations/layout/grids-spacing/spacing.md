# Grids and spacing

Space groups related content, draws the eye to what matters, and gives a layout its character

- Close spacing groups things implicitly, and outlines or containers group them explicitly
- Rhythm, similarity, proximity, and continuity show what belongs together
- Generous space around a block gives it emphasis
- Every space is a `--mo-ref-space-*` token, never a literal value

## Spacing to group content

- **Implicit grouping:** things close together, with more space around the group, read as one. A caption under an image, or the items of a carousel, are implicit groups
- **Explicit grouping:** an outline, a divider, a shadow, or a container color draws the group's edge. A card is an explicit group, and so is a list item between dividers
- **Which to use:** use implicit grouping for the page's text and explicit grouping where an item is interactive or needs its own edge. The editor chooses a divider, and no component adds one on its own

## Spacing to direct attention

| Principle | What to do |
| :--- | :--- |
| Rhythm | Keep the space between related items the same, so the eye can follow them, even when their heights differ |
| Similarity | Give similar items the same size and spacing, so they read as the same kind of thing |
| Proximity | Put a button next to the content it acts on |
| Continuity | Put related items in one row or column, like a row of chips that acts as one control |

## Spacing as expression

- **Focal points:** put the key action or content in the same place on every page, like a carousel's title
- **Negative space:** a generous margin around a block raises its importance. A denser layout feels focused, and a looser one feels calm

## Example

A group where the title and its text sit close together, and more space separates the group from the next:

```css
.mo-outlined-card__headline {
  margin-block-end: var(--mo-ref-space-100);
}

.mo-outlined-card {
  margin-block-end: var(--mo-ref-space-400);
}
```

## Read more

- [Overview](overview.md), [Grids](grids.md), and [Density](density.md), the other pages of this section
- [Spacing](../../../styles/spacing.md), for every token and its value
- [Card](../../../components/card/overview.md), [Divider](../../../components/divider/overview.md), and [List](../../../components/list/overview.md), for components that group explicitly
- [Spacing](https://m3.material.io/foundations/layout/grids-spacing/spacing) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
