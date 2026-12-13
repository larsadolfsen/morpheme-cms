# Button group

What a button group stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b2g6`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | With two or more entries, `StandardButtonGroup` or `ConnectedButtonGroup`. With one entry, that entry's own `componentType`, like `FilledButton` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `componentType` | On the `ListItem`: the button's kind, `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, `TextButton`, `StandardIconButton`, `FilledIconButton`, `FilledTonalIconButton`, or `OutlinedIconButton` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `arrow_forward` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the button's label, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `url` | On the `item`: a path, like `/pricing/`, or a `tel:` or `mailto:` address | schema.org, [Thing](https://schema.org/Thing) |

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

- **One button:** a block with one entry is a single button, and its `componentType` is that entry's. Adding a second entry makes it a `StandardButtonGroup`, and removing all but one makes it a single button again
- **Mixed kinds:** each button has its own `componentType`, so a group can mix kinds, like a filled button beside an outlined button or an icon button, as Material 3 allows
- **In the header:** a Buttons block may go in the [header](../app-bar/data.md#fields)

## Fields

A button group reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The button's label |
| `url` | `item` | The button is a link to it |
| `icon` | `ListItem` | An icon before the label, or after it when it's `arrow_forward` |
| `componentType` | `ListItem` | The button's kind: `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, `TextButton`, `StandardIconButton`, `FilledIconButton`, `FilledTonalIconButton`, or `OutlinedIconButton`. An icon button shows only its `icon`, and its `name` is its accessible name |

A button group keeps every other field and doesn't show it. The block stores no name of its own: the heading right above it names the group. Every button is small and round, and none is a toggle.

A button group sizes its buttons to their labels and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout.md#grid).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`

## What's missing

None.

## Open questions

None.
