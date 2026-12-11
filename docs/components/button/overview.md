# Button

Buttons prompt most actions in a UI.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `potentialAction` | A list of actions on an `item` | schema.org, [potentialAction](https://schema.org/potentialAction) |
| `name` | The label, as plain text, like `Buy Pro` | schema.org, [Action](https://schema.org/Action) |
| `target` | A path, like `/buy/pro/`, or a full address | schema.org, [Action](https://schema.org/Action) |
| `componentType` | `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, or `TextButton` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-button` |
| Variant classes | Elevated button: `mo-is-elevated`<br>Filled button: none, the default<br>Tonal button: `mo-is-tonal`<br>Outlined button: `mo-is-outlined`<br>Text button: `mo-is-text` |
| Tokens | `--mo-comp-button-elevated-*`, `--mo-comp-button-filled-*`, `--mo-comp-button-tonal-*`, `--mo-comp-button-outlined-*`, `--mo-comp-button-text-*` |

## Example

The buttons of an entry, as JSON in its `item`:

```json
{
  "@type": "Product",
  "name": "Pro",
  "potentialAction": [
    {
      "name": "Buy Pro",
      "target": "/buy/pro/",
      "componentType": "FilledButton"
    },
    {
      "name": "Compare plans",
      "target": "/pricing/",
      "componentType": "OutlinedButton"
    }
  ]
}
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/buttons/overview):

- Buttons come in five colors: elevated, filled, tonal, outlined, and text.
- Buttons come in five sizes, from extra small to extra large, and two shapes: round and square.
- Keep labels concise and use sentence case.

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Elevated button](elevated.md) | `ElevatedButton` |
| [Filled button](filled.md) | `FilledButton` |
| [Tonal button](tonal.md) | `FilledTonalButton` |
| [Outlined button](outlined.md) | `OutlinedButton` |
| [Text button](text.md) | `TextButton` |

Changing `componentType` changes only how the button looks. Material 3 also gives each button a size, from extra small to extra large, and a round or square shape. The site uses small round buttons, and the editor uses every size and shape.

## Where Morpheme uses it

- **Site:** Buttons show the actions in an entry's `potentialAction`, each entry of a [button group](../button-group/overview.md), the header's button, and the cookie banner's answers.
- **Editor:** Buttons start every action on the editor's screens, sheets, and dialogs.

## Fields

A button in the site's data is one action in an `item`'s `potentialAction`:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | An action in `potentialAction` | The label |
| `target` | An action in `potentialAction` | The button is a link to it |
| `componentType` | An action in `potentialAction` | The variant |

## Markup

A button with a `target` is an `a` element. A button that does something on the page, like a cookie banner's answer, is a `button` element:

```html
<a class="mo-button" href="/buy/pro/">Buy Pro</a>
<button type="button" class="mo-button mo-is-outlined">No, thanks</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A button's name is its label. An icon in a button is decorative and has no name of its own.
- Each button is one tab stop. Enter follows a link, and Space or Enter activates a `button` element.
- A button's target is at least 48 by 48 CSS pixels where there's room, and never overlaps the next button's target.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every button.

## Deviations from Material 3

None.

## Read more

- [Data model](../../foundations/data-model.md), for `potentialAction` and `componentType`
- [Button group](../button-group/overview.md), for a block of buttons
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/buttons/overview), [Specs](https://m3.material.io/components/buttons/specs), [Guidelines](https://m3.material.io/components/buttons/guidelines), and [Accessibility](https://m3.material.io/components/buttons/accessibility) of buttons in Material 3

## Notes

- A button with a target is a native link, so Enter follows it and Space scrolls the page, where Material 3 says Space or Enter activates it. The owner approved that deviation for cards and button groups on 2026-12-11. It isn't approved for the button yet.
- The code stores an entry's buttons as `buttons`, each with `kind`, not as `potentialAction` with `componentType` (`src/standard/buttons/fields.ts`).
- The code's button sizes and shapes are `buttonSizes` and `buttonShapes` in `theme/ui/Button.tsx`.
- `ElevatedButton` follows the pattern of the other values. It isn't one of the four kinds the button group offers.
