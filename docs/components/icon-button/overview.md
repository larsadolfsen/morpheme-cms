# Icon button

An icon button is a button with only an icon, like share or close

- Use an icon button for a familiar action that an icon says well
- Four variants: standard, filled, tonal, outlined
- An icon button has no visible label, so it always has a name
- On the web, an icon button shows its name in a tooltip

## Variants

There are four icon button variants. Each reads the same data, so the variant you use depends on emphasis alone.

| Variant | `componentType` | Emphasis |
| :--- | :--- | :--- |
| [Filled icon button](filled.md) | `FilledIconButton` | High: the main action |
| [Tonal icon button](tonal.md) | `FilledTonalIconButton` | Medium: a secondary action |
| [Outlined icon button](outlined.md) | `OutlinedIconButton` | Medium: a secondary action with a boundary |
| [Standard icon button](standard.md) | `StandardIconButton` | Low: an action beside other content |

Material 3 also gives an icon button a size, from extra small to extra large, a width (narrow, default, or wide), and a toggle option. The editor uses them all.

## When to use an icon button

1. Use an icon button when one icon says what the action does, such as share, close, or call
2. Use a [button](../button/overview.md) when the action needs a label to be clear
3. Use a [button group](../button-group/overview.md) for a row of related actions

## Anatomy

An icon button has a container and an icon. Its name is not drawn, but it is always there.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The variant's surface: filled, tonal, outlined, or none |
| Icon | `icon` | The Material Symbols icon |
| Name | `name` | The accessible name, and the text of the tooltip |
| Target | `url` | The address the button opens |

## Example

An icon button that calls the business:

```json
{
  "@type": "ListItem",
  "@id": "e5p1",
  "position": 1,
  "componentType": "StandardIconButton",
  "icon": "call",
  "item": { "@type": "Thing", "name": "Call us", "url": "tel:+4512345678" }
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Tooltip](../tooltip/overview.md), for the name an icon button shows on hover
- [Overview](https://m3.material.io/components/icon-buttons/overview), [Specs](https://m3.material.io/components/icon-buttons/specs), [Guidelines](https://m3.material.io/components/icon-buttons/guidelines), and [Accessibility](https://m3.material.io/components/icon-buttons/accessibility) of icon buttons in Material 3

## What's missing

None.

## Open questions

None.
