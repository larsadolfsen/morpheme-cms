# Button group

A button group block shows each entry of an `ItemList` as a button that opens a page or a promotion, in one of two variants: standard or connected

- Use a button group for a row of related actions
- Two variants: standard, connected
- Every button reads the same entry data, so the variant you use depends on style alone
- One button isn't a group: a **Buttons** block with one entry is a single button, which can be an icon button

## Variants

There are two button group variants. Each reads the same data, so switching between them changes only how the buttons look.

| Variant | `componentType` | Layout |
| :--- | :--- | :--- |
| [Standard button group](standard.md) | `StandardButtonGroup` | A gap between the buttons |
| [Connected button group](connected.md) | `ConnectedButtonGroup` | Buttons joined into one shape |

## When to use a button group

1. Use a button group for related actions that sit together, such as Get started and Pricing
2. Use a [button](../button/overview.md) for one action
3. Use an [icon button](../icon-button/overview.md) for one action that an icon says well
4. Use a [card](../card/overview.md) when each entry needs its own text and media

## Anatomy

A button group has a container and its buttons. Every button reads one entry.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The group, with the `group` role |
| Button | `componentType` on each `ListItem` | A [button](../button/overview.md) or an [icon button](../icon-button/overview.md) |
| Label | `name` | The text of a button, or the name of an icon button |
| Icon | `icon` | An icon before the label, or the only part of an icon button |
| Target | `url` | The address or the promotion the button opens |

## Example

A `StandardButtonGroup` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b2g6",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Get started",
        "url": "/get-started/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Pricing",
        "url": "/pricing/"
      }
    }
  ]
}
```

- **One button:** a block with one entry is a single button, and its `componentType` is that entry's. Adding a second entry makes it a `StandardButtonGroup`, and removing all but one makes it a single button again
- **Mixed kinds:** each button has its own `componentType`, so a group can mix kinds, like a filled button beside an outlined button or an icon button, as Material 3 allows
- **In the header:** a Buttons block may go in the left or right area of an [app bar](../app-bar/overview.md#blocks)

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`
- [Overview](https://m3.material.io/components/button-groups/overview), [Specs](https://m3.material.io/components/button-groups/specs), [Guidelines](https://m3.material.io/components/button-groups/guidelines), and [Accessibility](https://m3.material.io/components/button-groups/accessibility) of button groups in Material 3

## What's missing

None.

## Open questions

None.
