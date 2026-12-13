# Expandable list

An expandable list shows each entry of an `ItemList` as a row that opens to show its text, in one of two variants: standard or segmented

- A block of rows that open to show their text
- Two variants: standard, segmented
- Every row reads the same entry data, so you can switch variants without losing content
- `singleOpen` keeps one row open at a time

## Variants

| Variant | `componentType` |
| :--- | :--- |
| Standard. The rows sit on the page with a line between them, and an open row gets a surface of its own | `StandardExpandableList` |
| Segmented. Each row is on its own surface, and the `ul` adds `mo-block-accordion__segmented` | `SegmentedExpandableList` |

## Add an expandable list

1. In the editor, open the insert menu and choose **Expandable list**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `Question`
- [List](../list/overview.md), for rows whose text is always visible
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/lists/overview) and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3, the part an expandable list is built from

## What's missing

None.

## Open questions

- Should each variant get a page of its own, as the other components have? The two variants share this page, because their markup differs by one class.
