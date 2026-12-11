# Bottom sheet

A bottom sheet shows secondary content anchored to the bottom of the screen, in one of two variants: standard or modal.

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

## Variants

| Variant |
| :--- |
| [Standard bottom sheet](standard.md) |
| [Modal bottom sheet](modal.md) |

## Where Morpheme uses it

- On the site: a promotion with `componentType: BottomSheet`, the action bar at the bottom of a phone's screen, and an app's booking sheet
- In the editor: the settings of a block or an entry on a phone, and choices like the insert menu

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

- A modal bottom sheet has the `dialog` role, named by its headline. The focus moves into it when it opens and back when it closes, and Escape closes it
- The drag handle is the only labeled part of the sheet's frame. Its role is `button`, and Space or Enter changes the sheet's height
- The action bar is a standard bottom sheet. It doesn't take the focus, and the keyboard reaches it after the page's content
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a bottom sheet

## Deviations from Material 3

None.

## Read more

- [Dialog](../dialog/overview.md), the other way a promotion opens
- [Toolbar](../toolbar/overview.md), for the action bar's buttons
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/bottom-sheets/overview), [Specs](https://m3.material.io/components/bottom-sheets/specs), [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines), and [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) of bottom sheets in Material 3

## Notes

- The code stores the action bar as a promotion of the kind `bookingbar` (`theme/components/ActionBar.astro`, `site/popups.ts`). Not decided: its `componentType`. `BottomSheet` alone doesn't tell it from a modal promotion
