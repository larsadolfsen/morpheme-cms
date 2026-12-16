# Canonical layout examples

A list-detail layout pairs a list of items with the details of one item, and shows them together or one at a time

- Use it for parent and child content, like a folder and a file, or a collection and an item
- One pane at a time on compact, one or two on medium, two from expanded
- A back button shows only when one pane shows at a time
- A selected item shows only when both panes show

## Visible panes

| Breakpoint | Panes |
| :--- | :--- |
| Compact | 1 |
| Medium | 1, or 2 |
| Expanded | 2 |
| Large | 2 |
| Extra-large | 2 |

## Across breakpoints

- **Compact:** one pane, either the list or the detail
- **Medium:** one pane for dense content or a focused task. Two panes to browse and switch quickly, with a navigation bar or a modal rail so the panes use the width
- **Expanded and up:** two panes

## Behavior

- **Back button:** the detail view shows it only in a single-pane layout
- **Selected item:** the list marks the selected item only in a two-pane layout
- **Focus:** group explicitly and implicitly to show which pane is in focus
- **No item selected:** a single pane shows the list, and two panes show an empty detail pane
- **Item selected:** going from one pane to two shows both, with the item's details. Going from two to one shows the detail, with an app bar, and returns to the list when the product has no deep navigation
- **Saved state:** the detail keeps its scroll position and each item's read state when a person moves between items

## On a site

A collection page is the list and an item page is the detail. They're separate pages with their own addresses, so a site shows one pane at a time at every breakpoint. A template places the collection and the item. See [Templates](../../../develop/content-types.md#templates).

## Example

A collection page's list, and the item template it opens, as a link from each entry to the item's page:

```json
{
  "@type": "ItemList",
  "@id": "b2k5",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": { "@id": "p4w2" }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Feed](feed.md), and [Supporting pane](supporting-pane.md), the other pages of this section
- [Panes](../scaffold/panes.md), for single and two-pane layouts
- [Data model](../../../develop/data-model.md#references), for an entry that points to a page
- [List-detail](https://m3.material.io/foundations/layout/canonical-examples/list-detail) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

None.

## Open questions

- Does a site get a two-pane list-detail layout, with the list beside the item's page?
