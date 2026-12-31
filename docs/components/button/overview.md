# Button

A button starts an action, like opening a page or answering the cookie banner

- Use a button for an action that has a label, such as Buy or Get started
- Five variants: elevated, filled, tonal, outlined, text
- A button is stored as an entry's `potentialAction`, with the variant in `componentType`
- A button with a `target` is a link or opens a [promotion](../../data/globals.md#promotions), and a button without one acts on the page, like copying a discount code

## Variants

There are five button variants. Each reads the same data, so the variant you use depends on emphasis alone.

| Variant | `componentType` | Emphasis |
| :--- | :--- | :--- |
| [Filled button](filled.md) | `FilledButton` | High: the main action |
| [Tonal button](tonal.md) | `FilledTonalButton` | Medium: a secondary action |
| [Elevated button](elevated.md) | `ElevatedButton` | Medium: a button that needs separation from a busy background |
| [Outlined button](outlined.md) | `OutlinedButton` | Medium: a secondary action with a boundary |
| [Text button](text.md) | `TextButton` | Low: a tertiary action |

Changing `componentType` changes only how the button looks. Material 3 also gives each button a size, from extra small to extra large, and a round or square shape. The default theme uses small round buttons, and the editor uses every size and shape.

## When to use a button

1. Use a button for an action with a text label
2. Use an [icon button](../icon-button/overview.md) when an icon alone says what the action does, such as share or close
3. Use a [button group](../button-group/overview.md) for a row of related buttons
4. Use a link in the page's text for a reference inside a sentence

## Anatomy

A button has a container and a label. The icon is optional.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The variant's surface: filled, tonal, elevated, outlined, or none |
| Label | `name` | The text inside the button |
| Icon | `icon` | An icon before the label |
| Target | `target` | The address or the promotion the button opens |
| Copied text | `copyText` | Not shown. The button copies it |

## Example

An action on a product, as a filled button that links to a page:

```json
{
  "@id": "a3p4",
  "name": "Buy Pro",
  "target": "/buy/pro/",
  "componentType": "FilledButton"
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `potentialAction` and `componentType`
- [Overview](https://m3.material.io/components/buttons/overview), [Specs](https://m3.material.io/components/buttons/specs), [Guidelines](https://m3.material.io/components/buttons/guidelines), and [Accessibility](https://m3.material.io/components/buttons/accessibility) of buttons in Material 3

## What's missing

None.

## Open questions

None.
