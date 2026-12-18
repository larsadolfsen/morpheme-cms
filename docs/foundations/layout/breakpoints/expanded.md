# Breakpoints

An expanded layout is for windows from 840 to 1199px wide, and two panes are usually best

- A navigation rail, collapsed or expanded
- One or two panes, with two recommended
- A fixed pane is 360px
- Margins and the spacer are 24px

## Navigation

Use a navigation rail, collapsed or expanded. The rail can be hidden on a secondary destination as long as a back button reaches the primary one. For sorting, filtering, or secondary navigation, put tabs or other components in the pane itself.

## Panes

- **Two panes:** the usual choice. In a fixed-and-flexible layout the fixed pane is 360px
- **Split pane:** two flexible panes, with the spacer visually centered. The rail and the first pane together take half of the window
- **Single pane:** keep it for content with a lot in it, like a video

## Spacing

Margins and the spacer between panes are 24px. The grid has 8 columns.

## Special considerations

An expanded layout must change to compact or medium when a foldable folds, a tablet rotates to portrait, a product enters split-screen, or a window is resized.

## Example

The supporting pane that sits in a fixed pane beside the page's text, from expanded:

```json
{
  "@type": "WPSideBar",
  "@id": "supportingPane",
  "componentType": "StandardSideSheet",
  "text": "## Opening hours\n\n::block{#b4m9}"
}
```

## Read more

- [Overview](overview.md), [Compact](compact.md), [Medium](medium.md), and [Large and extra-large](large-extra-large.md), the other pages of this section
- [Supporting pane](../canonical-examples/supporting-pane.md), for the supporting pane beside the text
- [Expanded](https://m3.material.io/foundations/layout/breakpoints/expanded) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

None.
