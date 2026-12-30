# Bottom sheet

A bottom sheet rises from the bottom of the screen with a promotion or a booking

- Use a bottom sheet for content that rises from the bottom of a phone's screen
- Two variants: standard, modal
- On the site, a bottom sheet shows a [promotion](../../data/globals.md#promotions) whose block opens in one, like an app's booking sheet
- A standard bottom sheet with only buttons stays along the bottom edge

## Variants

There are two bottom sheet variants. The variant you use depends on whether the page behind stays usable.

| Variant | `componentType` |
| :--- | :--- |
| [Standard bottom sheet](standard.md) | `StandardBottomSheet` |
| [Modal bottom sheet](modal.md) | `ModalBottomSheet` |

## When to use a bottom sheet

1. Use a standard bottom sheet for actions that sit along the bottom of a phone while the page stays usable
2. Use a modal bottom sheet for content that needs attention over a scrim
3. Use a [side sheet](../side-sheet/overview.md) for the same job on a wide screen
4. Use a [dialog](../dialog/overview.md) for a decision

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The surface at the bottom of the screen |
| Drag handle | None | A button that changes the sheet's height |
| Headline | `name` | The title |
| Supporting text | `description` | The text below the headline |
| Actions | `potentialAction` | The buttons |

## Example

A promotion shown in a bottom sheet, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "blockType": "newsletter/signup-sheet",
  "componentType": "ModalBottomSheet",
  "isPartOf": { "@id": "site" },
  "openOn": "button",
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "potentialAction": [
    { "@id": "a2m7", "name": "Shop now", "target": "/shop/", "componentType": "FilledButton" }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Dialog](../dialog/overview.md), the other way a promotion opens
- [Overview](https://m3.material.io/components/bottom-sheets/overview), [Specs](https://m3.material.io/components/bottom-sheets/specs), [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines), and [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) of bottom sheets in Material 3

## What's missing

None.

## Open questions

None.
