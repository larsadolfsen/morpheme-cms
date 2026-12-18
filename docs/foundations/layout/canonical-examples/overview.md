# Canonical layout examples

Canonical layouts are tested starting points for a page's layout at every breakpoint: feed, list-detail, and supporting pane

- Three examples: feed, list-detail, supporting pane
- Each fills the scaffold's regions, and each changes at compact, medium, and expanded
- Start from one, and build a custom layout on top of it
- Layering a pane above the content makes a focused task

## The three layouts

| Layout | Use it for | In Morpheme |
| :--- | :--- | :--- |
| [Feed](feed.md) | Browsing many pieces of content in a grid | A block of cards or a list on the column grid |
| [List-detail](list-detail.md) | Picking an item from a long list and seeing its details | A collection page and its item pages |
| [Supporting pane](supporting-pane.md) | Content that only means something beside the main content | The page's text and its supporting pane |

## Custom layouts

Build on a canonical layout, or layer scaffold parts. The levitate strategy puts a pane above the page so a person can finish one task, like reviewing a basket or answering a comment. A modal [dialog](../../../components/dialog/overview.md), [bottom sheet](../../../components/bottom-sheet/overview.md), or [side sheet](../../../components/side-sheet/overview.md) is a layered pane.

## Example

A page that mixes two layouts: a feed of cards in the primary pane, and a supporting pane beside it:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "FilledCard",
  "columnSpan": 4
}
```

The `supportingPane` global fills the supporting pane, on a layout with `supportingPane: true`.

## Read more

- [Feed](feed.md), [List-detail](list-detail.md), and [Supporting pane](supporting-pane.md), the three layouts
- [Scaffold](../scaffold/overview.md), for the regions each layout fills
- [Canonical layout examples](https://m3.material.io/foundations/layout/canonical-examples) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
