# Dialog

A dialog asks for a decision or shows a promotion on a surface over the page

- Two variants: basic, full-screen
- On the site: promotions, stored with `componentType` `Dialog`
- In the editor: confirming risky actions, like deleting a page, and short forms

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WebPageElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WebPageElement` | schema.org, [WebPageElement](https://schema.org/WebPageElement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `Dialog`, or `BottomSheet` for a bottom sheet | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name` | The headline, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `description` | The supporting text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | A reference to a media record: `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | The buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-dialog` |
| Variant classes | Basic dialog: `mo-is-basic`<br>Full-screen dialog: `mo-is-full-screen` |
| Tokens | `--mo-comp-dialog-*`, `--mo-comp-full-screen-dialog-*` |

## Example

A promotion shown in a dialog, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "componentType": "Dialog",
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "image": {
    "@id": "m3q7z"
  },
  "potentialAction": [
    {
      "name": "Shop now",
      "target": "/shop/",
      "componentType": "FilledButton"
    }
  ]
}
```

## Variants

| Variant |
| :--- |
| [Basic dialog](basic.md) |
| [Full-screen dialog](full-screen.md) |

## Where Morpheme uses it

- **Site:** A basic dialog shows a promotion whose `componentType` is `Dialog`. The cookie banner uses a basic dialog's surface without blocking the page.
- **Editor:** Dialogs confirm risky actions, like deleting a page, and hold short forms. A full-screen dialog holds a longer form on a phone.

## Fields

A promotion is a `WebPageElement` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | `Dialog`, or `BottomSheet` for a [bottom sheet](../bottom-sheet/overview.md) |
| `name` | `WebPageElement` | The headline |
| `description` | `WebPageElement` | The supporting text |
| `image` | `WebPageElement` | An image above the headline |
| `potentialAction` | `WebPageElement` | The buttons |

## Markup

A dialog is a `dialog` element, named by its headline. A modal dialog opens with `showModal()`. The cookie banner is a `region` with the dialog's surface, and opens without blocking the page:

```html
<div class="mo-dialog mo-is-basic" role="region" aria-label="Cookies">
  <p class="mo-dialog__headline">We use cookies</p>
  <div class="mo-dialog__actions">
    <button type="button" class="mo-button mo-is-outlined">No, thanks</button>
    <button type="button" class="mo-button">Yes, thanks</button>
  </div>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A modal dialog is named by its headline. The focus moves to its first control when it opens and back where it was when it closes.
- Tab and Shift+Tab stay inside a modal dialog. Escape closes it. Space or Enter activates the focused button.
- A promotion opens only once the page has loaded and never while the cookie banner asks or another dialog is open. A closed promotion doesn't open again by itself.
- The cookie banner's two answers are equally easy to reach and to read.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a dialog.

## Deviations from Material 3

None.

## Read more

- [Bottom sheet](../bottom-sheet/overview.md), the other way a promotion opens
- [Content types](../../foundations/content-types.md#globals), for promotions
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/dialogs/overview), [Specs](https://m3.material.io/components/dialogs/specs), [Guidelines](https://m3.material.io/components/dialogs/guidelines), and [Accessibility](https://m3.material.io/components/dialogs/accessibility) of dialogs in Material 3

## What's missing

- The variant pages have no stored data: the JSON that the editor saves for each variant.

## Open questions

- Does a promotion's `componentType` stay `Dialog` and `BottomSheet`, the components' names, or become a variant's name, like `BasicDialog` and `ModalBottomSheet`?
- How does a promotion store when it opens?
- Does a basic dialog have the `alertdialog` role, as Material 3 says for the web, or the `dialog` role?
