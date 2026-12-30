# Dialog

A dialog asks for a decision or shows a promotion on a surface over the page

- Use a dialog for something that needs attention before the page goes on
- Two variants: basic, full-screen
- On the site, a basic dialog shows a [promotion](../../data/globals.md#promotions) whose block opens in one, stored with `componentType` `BasicDialog`
- In the editor, dialogs confirm risky actions and hold short forms

## Variants

There are two dialog variants. The variant you use depends on how much the dialog holds.

| Variant |
| :--- |
| [Basic dialog](basic.md) |
| [Full-screen dialog](full-screen.md) |

## When to use a dialog

1. Use a dialog for a decision, a confirmation, or a promotion that needs an answer
2. Use a [snackbar](../snackbar/overview.md) for a message that needs no answer
3. Use a [bottom sheet](../bottom-sheet/overview.md) or a [side sheet](../side-sheet/overview.md) for extra content next to the page
4. Use a full-screen dialog for a longer form on a phone

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `componentType` | The surface over the page |
| Headline | `name` | The title of the dialog |
| Supporting text | `description` | The text below the headline |
| Image | `image` | An image above the headline |
| Actions | `potentialAction` | The buttons at the bottom |

## Example

A promotion shown in a dialog, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "componentType": "BasicDialog",
  "isPartOf": { "@id": "site" },
  "openOn": "time",
  "openAt": 5,
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "potentialAction": [
    { "@id": "a1k3", "name": "Shop now", "target": "/shop/", "componentType": "FilledButton" }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Bottom sheet](../bottom-sheet/overview.md), the other way a promotion opens
- [Promotions](../../data/globals.md#promotions), for what a promotion is and where it shows
- [Overview](https://m3.material.io/components/dialogs/overview), [Specs](https://m3.material.io/components/dialogs/specs), [Guidelines](https://m3.material.io/components/dialogs/guidelines), and [Accessibility](https://m3.material.io/components/dialogs/accessibility) of dialogs in Material 3

## What's missing

None.

## Open questions

None.
