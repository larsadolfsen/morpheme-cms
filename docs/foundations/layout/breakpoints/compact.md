# Breakpoints

A compact layout is for windows under 600px wide, and it has one pane

- One pane, one view
- Navigation near the bottom edge, or a modal expanded navigation rail
- Margins of 16px
- A compact window grows into a medium or expanded one when a person rotates, unfolds, or resizes

## Navigation

Use a navigation bar or a modal expanded navigation rail, close to the edge a thumb reaches. A site's menu is a modal expanded rail that opens over the page, and a site's `mobileNavigation` setting can show the mobile menu as tabs under the header instead.

## Panes

One flexible pane fills the window. A supporting pane sits below the text, and a docked pane like a bottom sheet holds extra actions.

## Spacing

Margins are 16px on the leading and trailing edge. The grid has 4 columns.

## Special considerations

Compact layouts must change to a larger one on the fly when a foldable unfolds, a phone rotates to landscape, a tablet leaves split-screen, or a window is resized larger.

## Example

A menu whose modal rail opens from the right on a compact window:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "menu",
  "openFrom": "Right"
}
```

## Read more

- [Overview](overview.md), [Medium](medium.md), [Expanded](expanded.md), and [Large and extra-large](large-extra-large.md), the other pages of this section
- [Navigation rail](../../../components/navigation-rail/expanded.md), for the modal expanded rail
- [Compact](https://m3.material.io/foundations/layout/breakpoints/compact) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
