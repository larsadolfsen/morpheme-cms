# Button group

A button group block shows each entry of an `ItemList` as a button that links to a page, in one of two variants: standard or connected.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b2g6`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `StandardButtonGroup` or `ConnectedButtonGroup` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `componentType` | On the `ListItem`: the button's kind, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, or `TextButton` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `arrow_forward` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the button's label, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `url` | On the `item`: a path, like `/pricing/` | schema.org, [Thing](https://schema.org/Thing) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-button-group`, with `mo-button` on each button |
| Variant classes | Standard button group: `mo-is-standard`<br>Connected button group: `mo-is-connected` |
| Tokens | `--mo-comp-button-group-standard-*`, `--mo-comp-button-group-connected-*` |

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

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Standard button group](standard.md) | `StandardButtonGroup` |
| [Connected button group](connected.md) | `ConnectedButtonGroup` |

## Add a button group

1. In the editor, open the insert menu and choose **Buttons**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Markup

The group is a `div` with the `group` role, named by the heading right above the block. Each button is an `a`:

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-is-standard">
  <a class="mo-button mo-is-tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-is-tonal" href="/pricing/">Pricing</a>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Fields

A button group reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The button's label |
| `url` | `item` | The button is a link to it |
| `icon` | `ListItem` | An icon before the label, or after it when it's `arrow_forward` |
| `componentType` | `ListItem` | The button's kind: `FilledButton`, `FilledTonalButton`, `OutlinedButton`, or `TextButton` |

A button group keeps every other field and doesn't show it. The block stores no name of its own: the heading right above it names the group. Every button is small and round, and none is a toggle.

A button group sizes its buttons to their labels and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout.md#grid).

## Accessibility

- The group has the `group` role and is named by the heading right above the block, with `aria-labelledby`. It isn't a tab stop. Each button is a native link and its own tab stop. Enter follows it.
- A button's name is its label, from the `item`'s `name`.
- A button's target grows to 48 by 48 CSS pixels where there's room, and never overlaps the next button's target.
- The base theme meets WCAG 2.2 AA for each button's text, container, and outline colors. If you make a theme, keep that contrast and a visible focus indicator on every button.

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| Space or Enter activates a focused button ([Accessibility](https://m3.material.io/components/button-groups/accessibility), Keyboard navigation) | Enter follows a button's link, and Space scrolls the page | Each button is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/button-groups/overview), [Specs](https://m3.material.io/components/button-groups/specs), [Guidelines](https://m3.material.io/components/button-groups/guidelines), and [Accessibility](https://m3.material.io/components/button-groups/accessibility) of button groups in Material 3

## Notes

- The code draws a buttons block as separate `mo-button` links in a row, `mo-block-buttons`, with no group around them (`theme/blocks/buttons/View.tsx`). The `mo-button-group` component exists in `theme/ui/ButtonGroup.tsx`, and the buttons block doesn't use it.
- Today the code stores each button's kind as `kind`, `filled`, `tonal`, `outlined`, or `text` (`src/standard/buttons/fields.ts:14`), not as `componentType`.
- The code stores a button as `label` and `to` or `href`, not `name` and `url` in an `item` (`src/standard/buttons/fields.ts:14`).
- `ButtonGroup` names the group with `aria-label` from its `label` prop, not with `aria-labelledby` from the heading above (`theme/ui/ButtonGroup.tsx`).
