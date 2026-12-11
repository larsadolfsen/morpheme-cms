# Dialog

Dialogs provide important prompts in a user flow.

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

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/dialogs/overview):

- Use a dialog to make sure people act on information.
- Give a dialog one task.
- A dialog commonly confirms a risky action, like deleting something.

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

## Notes

- Material 3 says a basic dialog on the web has the `alertdialog` role ([Accessibility](https://m3.material.io/components/dialogs/accessibility)). The code's promotions use a `dialog` element with its own `dialog` role (`theme/ui/Dialog.tsx`). That's a deviation the owner hasn't decided yet.
- `componentType` for a promotion is `Dialog` or `BottomSheet`, per [Content types](../../foundations/content-types.md#globals). Those are component names, not variant names like `BasicDialog`. The owner hasn't decided whether to change them.
- The code stores promotions as files in `popups/` under Content, with the time they open in `delay`, `scroll`, and `trigger` (`site/popups.ts`). Not decided: how those are stored on a `WebPageElement`.
- The cookie banner's texts are an app's settings, a tool without a schema.org type, per [Data model](../../foundations/data-model.md#kinds-of-blocks) (`theme/components/CookieConsent.astro`).
