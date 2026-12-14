# Dialog

A dialog asks for a decision or shows a promotion on a surface over the page

- Two variants: basic, full-screen
- On the site: promotions, stored with `componentType` `BasicDialog`
- In the editor: confirming risky actions, like deleting a page, and short forms

## Variants

| Variant |
| :--- |
| [Basic dialog](basic.md) |
| [Full-screen dialog](full-screen.md) |

## Where Morpheme uses it

- **Site:** A basic dialog shows a promotion whose `componentType` is `BasicDialog`. The cookie banner uses a basic dialog's surface without blocking the page.
- **Editor:** Dialogs confirm risky actions, like deleting a page, and hold short forms. A full-screen dialog holds a longer form on a phone.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Bottom sheet](../bottom-sheet/overview.md), the other way a promotion opens
- [Content types](../../foundations/content-types.md#globals), for promotions
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/dialogs/overview), [Specs](https://m3.material.io/components/dialogs/specs), [Guidelines](https://m3.material.io/components/dialogs/guidelines), and [Accessibility](https://m3.material.io/components/dialogs/accessibility) of dialogs in Material 3

## What's missing

None.

## Open questions

None.
