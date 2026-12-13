# Button

A button starts an action, like opening a page or answering the cookie banner

- Five variants: elevated, filled, tonal, outlined, text
- Stored as an entry's `potentialAction`, with the variant in `componentType`
- On the site: entries' actions, the header's button, and the cookie banner's answers

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Elevated button](elevated.md) | `ElevatedButton` |
| [Filled button](filled.md) | `FilledButton` |
| [Tonal button](tonal.md) | `FilledTonalButton` |
| [Outlined button](outlined.md) | `OutlinedButton` |
| [Text button](text.md) | `TextButton` |

Changing `componentType` changes only how the button looks. Material 3 also gives each button a size, from extra small to extra large, and a round or square shape. The site uses small round buttons, and the editor uses every size and shape.

## Where Morpheme uses it

- **Site:** Buttons show the actions in an entry's `potentialAction`, each entry of a [button group](../button-group/overview.md), a Buttons block with one button, like the header's, and the cookie banner's answers.
- **Editor:** Buttons start every action on the editor's screens, sheets, and dialogs.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `potentialAction` and `componentType`
- [Button group](../button-group/overview.md), for a block of buttons
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/buttons/overview), [Specs](https://m3.material.io/components/buttons/specs), [Guidelines](https://m3.material.io/components/buttons/guidelines), and [Accessibility](https://m3.material.io/components/buttons/accessibility) of buttons in Material 3

## What's missing

None.

## Open questions

None.
