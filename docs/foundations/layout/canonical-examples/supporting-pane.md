# Canonical layout examples

A supporting pane layout puts the main content in a primary pane and related content in a smaller pane that only means something beside it

- The primary pane takes most of the space, about two thirds
- The supporting pane sits below the text on compact and medium, and beside it from expanded
- A beside pane is fixed: 360px on expanded, 412px on large and extra-large
- For content that has a parent-child relationship, use list-detail instead

## When to use it

Use a supporting pane when its content explains or extends the primary content, like comments on a document, a table of contents, or opening hours next to a page. If the second pane is a child of the first, use [list-detail](list-detail.md).

## Divide the space

| Breakpoint | Supporting pane | Width |
| :--- | :--- | :--- |
| Compact | Below the primary pane | Flexible |
| Medium | Below the primary pane | Flexible |
| Expanded | On the leading or trailing side | Fixed, 360px |
| Large and extra-large | On the leading or trailing side | Fixed, 412px |

On compact, a [bottom sheet](../../../components/bottom-sheet/overview.md) can keep the primary pane in focus while still giving access to the supporting content.

## On a site

The `supportingPane` global fills the supporting pane. It shows only on a layout with `supportingPane: true`, and a writer places blocks in it, like a table of contents that stays beside the text as the page scrolls. A layout can place it on either side of the text.

## Example

A supporting pane with a heading and two blocks, as JSON in the `data` column of its row:

```json
{
  "@type": "WPSideBar",
  "@id": "supportingPane",
  "componentType": "StandardSideSheet",
  "text": "## Opening hours\n\n::block{#b4m9}\n\n::block{#b5k2}"
}
```

## Read more

- [Overview](overview.md), [Feed](feed.md), and [List-detail](list-detail.md), the other pages of this section
- [Side sheet](../../../components/side-sheet/overview.md), for the component in the supporting pane
- [Layouts](../../../develop/content-types.md#layouts), for `supportingPane: true`
- [Supporting pane](https://m3.material.io/foundations/layout/canonical-examples/supporting-pane) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- Which side the supporting pane takes on a layout: the setting stores left or right, and a layout needs leading or trailing

## Open questions

None.
