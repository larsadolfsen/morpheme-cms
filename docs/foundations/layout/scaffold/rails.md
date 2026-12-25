# Scaffold

Rails fill the edges beside the panes, or float above them, and hold the navigation rail, toolbars, and other main controls

- On compact, the rail regions above and below the page can hold a toolbar, a FAB, or an input
- From medium, the leading side holds the navigation rail
- The trailing side holds supporting controls that act on a pane's content
- The leading edge is the left in a left-to-right language and the right in a right-to-left one

## Rail regions

| Breakpoint | Leading rail | Top and bottom rails |
| :--- | :--- | :--- |
| Compact | A modal expanded [navigation rail](../../../components/navigation-rail/expanded.md) | A [toolbar](../../../components/toolbar/overview.md) or a [FAB](../../../components/fab/overview.md) |
| Medium | A collapsed navigation rail | A toolbar or a FAB |
| Expanded and up | A collapsed navigation rail, or a standard expanded one on a wide window | A toolbar or a FAB |

- **The menu:** the site's main menu is the navigation rail. A modal expanded rail opens over the page on compact, and a rail sits beside the content from medium up
- **Menu tabs:** a navigation sidebar block can group its menu's pages in tabs. They sit at the top of the rail, above the pages of the selected tab, also when it opens as a modal
- **Placement:** a navigation sidebar block's edge is the app bar area it is in, or else its `side`, and every other rail sits on the leading edge. See [Bidirectionality and RTL](../bidirectionality-rtl.md)
- **Trailing rail:** a trailing rail holds controls for one pane, like a vertical [toolbar](../../../components/toolbar/overview.md). The supporting pane isn't a rail: it's a supporting [pane](panes.md)

## Example

A navigation sidebar block that opens from the trailing side. See [Navigation rail](../../../components/navigation-rail/overview.md#nesting-and-tabs) for its settings:

```json
{
  "@type": "ItemList",
  "@id": "m6c2",
  "componentType": "NavigationSidebar",
  "entryMode": "dynamic",
  "source": { "@id": "k7d2" },
  "side": "Trailing"
}
```

## Read more

- [Overview](overview.md), [Bars](bars.md), and [Panes](panes.md), the other pages of this section
- [Navigation rail](../../../components/navigation-rail/overview.md), [Toolbar](../../../components/toolbar/overview.md), and [FAB](../../../components/fab/overview.md), for the components in the rail regions
- [Rails](https://m3.material.io/foundations/layout/scaffold/rails) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Which rail a wide window shows, collapsed or standard expanded, and who decides

## Open questions

None.
