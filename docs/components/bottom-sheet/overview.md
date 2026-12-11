# Bottom sheet

Bottom sheets show secondary content anchored to the bottom of the screen.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WebPageElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WebPageElement` | schema.org, [WebPageElement](https://schema.org/WebPageElement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `BottomSheet` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `name`, `description`, `image`, `potentialAction` | As in a [dialog](../dialog/overview.md#names-and-values) | schema.org, [Thing](https://schema.org/Thing) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-bottom-sheet` |
| Variant classes | Standard bottom sheet: `mo-is-standard`<br>Modal bottom sheet: `mo-is-modal` |
| Tokens | `--mo-comp-sheet-bottom-*` |

## Example

A promotion shown in a bottom sheet, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "componentType": "BottomSheet",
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

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/bottom-sheets/overview):

- Use a bottom sheet at the compact and medium breakpoints.
- Keep the content secondary, never the page's main content.
- People can dismiss a bottom sheet to get back to the main content.

## Variants

| Variant |
| :--- |
| [Standard bottom sheet](standard.md) |
| [Modal bottom sheet](modal.md) |

## Where Morpheme uses it

- **Site:** A bottom sheet shows a promotion whose `componentType` is `BottomSheet`, the action bar at the bottom of a phone's screen, and an app's booking sheet.
- **Editor:** Bottom sheets hold settings and choices on a phone.

## Fields

A promotion in a bottom sheet has the same fields as one in a [dialog](../dialog/overview.md#fields):

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WebPageElement` | `BottomSheet` |
| `name`, `description`, `image`, `potentialAction` | `WebPageElement` | As in a dialog |

## Markup

A modal bottom sheet is a `dialog` element, named by its headline. A standard one is a `region`. The drag handle is a `button`:

```html
<button type="button" class="mo-bottom-sheet__handle" aria-label="Resize"></button>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A modal bottom sheet has the `dialog` role, named by its headline. The focus moves into it when it opens and back when it closes, and Escape closes it.
- The drag handle is the only labeled part of the sheet's frame. Its role is `button`, and Space or Enter changes the sheet's height.
- The action bar is a standard bottom sheet. It doesn't take the focus, and the keyboard reaches it after the page's content.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a bottom sheet.

## Deviations from Material 3

None.

## Read more

- [Dialog](../dialog/overview.md), the other way a promotion opens
- [Toolbar](../toolbar/overview.md), for the action bar's buttons
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/bottom-sheets/overview), [Specs](https://m3.material.io/components/bottom-sheets/specs), [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines), and [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) of bottom sheets in Material 3

## Notes

- The code stores the action bar as a promotion of the kind `bookingbar` (`theme/components/ActionBar.astro`, `site/popups.ts`).

## Open questions

These aren't decided yet:

- The action bar's `componentType`. `BottomSheet` alone doesn't tell it from a modal promotion.
