# Button group

A button group block shows each entry of an `ItemList` as a button that links to a page, in one of two variants: standard or connected

- A block of buttons that link to pages
- Two variants: standard, connected
- Every button reads the same entry data, so you can switch variants without losing content
- One button isn't a group: a **Buttons** block with one entry is a single button, which can be an icon button

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Standard button group](standard.md) | `StandardButtonGroup` |
| [Connected button group](connected.md) | `ConnectedButtonGroup` |

## Add a button group

1. In the editor, open the insert menu and choose **Buttons**. The block starts with one button.
2. Add a second button. The block becomes a button group.
3. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/button-groups/overview), [Specs](https://m3.material.io/components/button-groups/specs), [Guidelines](https://m3.material.io/components/button-groups/guidelines), and [Accessibility](https://m3.material.io/components/button-groups/accessibility) of button groups in Material 3

## What's missing

None.

## Open questions

None.
