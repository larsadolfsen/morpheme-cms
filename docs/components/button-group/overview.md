# Button group

A button group shows each entry of an `ItemList` as a Material 3 button that links to a page, in one of two variants: standard or connected.

```block
"@type": ItemList
componentType: StandardButtonGroup
name: Pages
itemListElement:
  - "@type": ListItem
    position: 1
    item:
      "@type": Thing
      name: Get started
      url: /get-started/
  - "@type": ListItem
    position: 2
    item:
      "@type": Thing
      name: Pricing
      url: /pricing/
```

## Component types

| `componentType` | Page |
| :--- | :--- |
| `StandardButtonGroup` | [Standard button group](standard.md) |
| `ConnectedButtonGroup` | [Connected button group](connected.md) |

## Fields

A button group reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The button's label |
| `url` | `item` | The button is a link to it |
| `icon` | `ListItem` | An icon before the label, or after it when it's `arrow_forward` |
| `name` | `ItemList` | The group's accessible name |

A button group keeps every other field and doesn't show it. Every button is small and round, and none is a toggle.

A button group sizes its buttons to their labels and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/data-model.md#grid).

## Markup

The group is a `div` with the `group` role and a name. Each button is an `a`:

```html
<div role="group" aria-label="Pages" class="mo-button-group mo-is-standard">
  <a class="mo-button mo-is-tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-is-tonal" href="/pricing/">Pricing</a>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The group has the `group` role and a name, and isn't a tab stop. Each button is a native link and its own tab stop. Enter follows it
- A button's name is its label, from the `item`'s `name`
- A button's target grows to 48 by 48 CSS pixels where there's room, and never overlaps the next button's target
- The base theme meets WCAG 2.2 AA for each button's text, container, and outline colors. A theme must keep that contrast and a visible focus indicator on every button

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| Space or Enter activates a focused button ([Accessibility](https://m3.material.io/components/button-groups/accessibility), Keyboard navigation) | Enter follows a button's link, and Space scrolls the page | Each button is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/button-groups/overview), [Specs](https://m3.material.io/components/button-groups/specs), [Guidelines](https://m3.material.io/components/button-groups/guidelines), and [Accessibility](https://m3.material.io/components/button-groups/accessibility) of button groups in Material 3

## Notes

- The code draws a buttons block as separate `mo-button` links in a row, `mo-block-buttons`, with no group around them (`theme/blocks/buttons/View.tsx`). The `mo-button-group` component exists in `theme/ui/ButtonGroup.tsx`, and the buttons block doesn't use it
- The code stores each button's kind as `kind` on the button, `filled`, `tonal`, `outlined`, or `text` (`src/standard/buttons/fields.ts:14`). In the data model, it's the button's `componentType`: `FilledButton`, `FilledTonalButton`, `OutlinedButton`, or `TextButton`
- The code stores a button as `label` and `to` or `href`, not `name` and `url` in an `item` (`src/standard/buttons/fields.ts:14`)
