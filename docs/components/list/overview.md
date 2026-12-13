# List

A list block shows each entry of an `ItemList` as a row, in one of two styles: standard or segmented

- A block of entries as rows
- Two variants: standard, segmented
- Every row reads the same entry data, so you can switch variants without losing content
- `numberOfItemsShown` sets how many rows show before **Show more**

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Standard list](standard.md) | `StandardList` |
| [Segmented list](segmented.md) | `SegmentedList` |

The two values are the two styles of the expressive list. The styles are a visual choice: changing `componentType` between them changes only how the rows look.

## Add a list

1. In the editor, open the insert menu and choose **List**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Expandable list](../expandable-list/overview.md), for rows that open to show more
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/lists/overview), [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## What's missing

None.

## Open questions

None.
