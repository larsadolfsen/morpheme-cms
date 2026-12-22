# Layout overview

A page's layout arranges its bars, rails, and panes on a column grid that adapts at each breakpoint

- A layout is a scaffold of bars, rails, and panes, placed on a grid
- Five breakpoints: compact, medium, expanded, large, extra-large
- Three canonical layouts to start from: feed, list-detail, supporting pane
- Every layout mirrors for right-to-left languages
- The same scaffold lays out a site and the editor, and every theme fills the same parts

A page's blocks, the header, the menu, the supporting pane, and the footer are stored as data. The layout decides where each one goes at each breakpoint, so a writer never positions anything by hand.

## Terms

| Term | In Morpheme |
| :--- | :--- |
| [Window](parts-of-layout.md#windows) | The browser window or the frame a site is shown in |
| [Breakpoint](../breakpoints/overview.md) | A window width where the layout changes. Material 3 renamed window size classes to breakpoints, and Morpheme uses the new name |
| [Grid](../grids-spacing/grids.md) | The columns every pane and block is placed on |
| [Scaffold](../scaffold/overview.md) | The page frame: bars, rails, and panes |
| [Bar](../scaffold/bars.md) | The app bar at the top, the optional navigation bar at the bottom |
| [Rail](../scaffold/rails.md) | The edge regions beside the panes, like the navigation rail |
| [Pane](../scaffold/panes.md) | A container for content. All content is in a pane |
| Margin | The space between the window's edge and the content |
| Spacer | The space between two panes |
| Gap | The space between two components inside a container |

## Where each part is stored

| Part | Stored as | Shown by |
| :--- | :--- | :--- |
| Top bar | The `header` global | [App bar](../../../components/app-bar/overview.md) |
| Leading rail | The `menu` global | [Navigation rail](../../../components/navigation-rail/overview.md) |
| Primary pane | The page's `text` and its blocks | Each block's component |
| Supporting pane | The `supportingPane` global, on a [layout](../../../develop/content-types.md#layouts) with `supportingPane: true` | [Side sheet](../../../components/side-sheet/overview.md) |
| End of the page | The `footer` global | [Footer](../../../components/footer/overview.md) |

Each global and each block has `breakpoints`, which change what it shows from a breakpoint upward. See [Breakpoints](../breakpoints/overview.md#block-breakpoints).

## Example

A page whose [layout](../../../develop/content-types.md#layouts) can show the supporting pane. The page's blocks fill the primary pane, and the `supportingPane` global fills the supporting pane:

```json
{
  "@type": "WebPage",
  "@id": "t3k8",
  "name": "Page with supporting pane",
  "supportingPane": true,
  "text": "::block{#b2k5}\n\n::block{#b3n8}"
}
```

## Read more

- [Parts of layout](parts-of-layout.md) and [Adaptive design](adaptive-design.md), the other pages of this section
- [Scaffold](../scaffold/overview.md), [Grids and spacing](../grids-spacing/overview.md), and [Breakpoints](../breakpoints/overview.md), the parts a layout is made of
- [Canonical layout examples](../canonical-examples/overview.md), the layouts to start from
- [Layouts](../../../develop/content-types.md#layouts) and [Globals](../../../develop/content-types.md#globals), for what a page and the globals store
- [Layout overview](https://m3.material.io/foundations/layout/layout-overview) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Where the footer sits in the scaffold, because Material 3's scaffold has no footer region

## Open questions

None.
