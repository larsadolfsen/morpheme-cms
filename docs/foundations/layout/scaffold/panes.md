# Scaffold

Panes hold all of a page's content, and a layout has one to three of them that change with the breakpoint

- Every page has at least one flexible pane
- A pane is fixed or flexible, and permanent or temporary
- Panes show in three ways: co-planar, floating, docked
- Panes adapt in three ways: show and hide, levitate, reflow
- Focus order follows the visual order

## How many panes

| Breakpoint | Recommended | Also possible |
| :--- | :--- | :--- |
| Compact | 1 | None |
| Medium | 1 | 2, for content with little information in it |
| Expanded | 2 | 1 |
| Large | 2 | 1 |
| Extra-large | 2 | 1 or 3 |

Never use more than three panes.

## Fixed and flexible

- **Flexible:** the pane grows and shrinks with the space. Every layout has at least one
- **Fixed:** the pane keeps its width, 360px on expanded and 412px on large and extra-large. A standard side sheet has a maximum width of 400px, a little under that
- **Permanent:** the pane is always there at that breakpoint, like the page's text
- **Temporary:** the pane appears when needed and can be dismissed, like a modal side sheet

## Layouts of panes

- **Single pane:** one flexible pane that fills the width. It works at every breakpoint and is the choice for compact and medium
- **Fixed and flexible:** a fixed pane beside a flexible one, in either order. It suits expanded, large, and extra-large, with the supporting pane as the fixed pane
- **Split pane:** two flexible panes of equal width, with the spacer in the middle. A navigation rail takes its width from the first pane, so the spacer stays centered
- **Three panes:** extra-large only, with a standard side sheet as the third. The rail can stay, collapse, or hide

## Showing panes

| Way | The pane | Use for |
| :--- | :--- | :--- |
| Co-planar | Sits beside another pane | The page's text and its supporting pane |
| Floating | Sits above the content, like a dialog | A short task that needs attention |
| Docked | Sits above the content and extends to one edge, like a bottom sheet | Extra actions on compact |

A floating or docked pane is modal when it blocks what's behind it and non-modal when it doesn't. A docked pane on compact becomes floating or co-planar on a larger window.

## How panes adapt

- **Show and hide:** the navigation rail is hidden on compact and shows beside the content from medium
- **Levitate:** the same menu opens over the page as a modal expanded rail on compact
- **Reflow:** the supporting pane sits below the text on compact and medium, and beside it from expanded

## Accessibility

- **Co-planar:** the tab order follows the visual order, left to right in a left-to-right language
- **Modal floating or docked:** focus moves into the pane when it opens, and back to what opened it when it closes
- **Non-modal floating or docked:** focus moves in and out, and the pane has its place in the reading order

## Example

A primary pane with a fixed supporting pane, which reflows below the text when there isn't room:

```css
.mo-scaffold__panes {
  display: grid;
  gap: var(--mo-ref-space-300);
}

@media (width >= 52.5rem) {
  .mo-scaffold__panes:has(.mo-pane--supporting) {
    grid-template-columns: minmax(0, 1fr) 22.5rem;
  }
}
```

## Read more

- [Overview](overview.md), [Bars](bars.md), and [Rails](rails.md), the other pages of this section
- [Canonical layout examples](../canonical-examples/overview.md), for panes in a feed, a list-detail, and a supporting-pane layout
- [Side sheet](../../../components/side-sheet/overview.md) and [Bottom sheet](../../../components/bottom-sheet/overview.md), for the components in a temporary pane
- [Panes](https://m3.material.io/foundations/layout/scaffold/panes) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- The tokens for a fixed pane's width and for the margin and spacer between panes, and the example uses a literal `22.5rem` until they exist

## Open questions

- Does a site use a split pane or three panes, or only a primary pane with a supporting pane?
