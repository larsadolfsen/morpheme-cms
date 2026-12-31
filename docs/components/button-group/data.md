# Button group

What a button group stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `type` column | Text | Yes | `ItemList`. See [Rows](../../data/documents-and-ids.md#rows) |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b2g6`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | With two or more entries, `StandardButtonGroup` or `ConnectedButtonGroup`. With one entry, that entry's own `componentType`, like `FilledButton` |
| `itemListElement` | List of `ListItem` | One of this or `source` | The entries, in order |
| `source` | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/` |
| `numberOfItems` | Number | No | How many entries the site reads from `source`, like `3` |

## Entry

Every entry is a `ListItem` with an `item`.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `@type` | `ListItem` | Text | Yes | `ListItem` |
| `@id` | `ListItem` | ID | Yes | A short ID, like `e1a7` |
| `position` | `ListItem` | Number | Yes | The entry's place in the list, starting at `1` |
| `componentType` | `ListItem` | Text | Yes | The button's kind: `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, `TextButton`, `StandardIconButton`, `FilledIconButton`, `FilledTonalIconButton`, or `OutlinedIconButton` |
| `icon` | `ListItem` | Text | For an icon button | The name of a Material Symbols icon, like `arrow_forward` |
| `copyText` | `ListItem` | Text | No | Text the button copies, like `WINTER10`. A button has this or a `url`, never both |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` |
| `name` | `item` | Text | Yes | The button's label, as plain text |
| `url` | `item` | Path or URL | No | A path, like `/pricing/`, a `tel:` or `mailto:` address, or `#` and the `@id` of a popup or bottom sheet, like `#g1h2`, to open it |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg) for `componentType`, `icon`, `copyText`, and `source`.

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
- **In the header:** a Buttons block may go in the left or right area of an [app bar](../app-bar/overview.md#blocks)

## Fields

A button group reads the entry's `ListItem` and its `item`, as [Data model](../../data/overview.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The button's label |
| `url` | `item` | The button is a link to it, or opens the promotion |
| `copyText` | `ListItem` | The button copies it, and a [snackbar](../snackbar/overview.md) says "Copied" |
| `icon` | `ListItem` | An icon before the label, or after it when it's `arrow_forward` |
| `componentType` | `ListItem` | The button's kind: `ElevatedButton`, `FilledButton`, `FilledTonalButton`, `OutlinedButton`, `TextButton`, `StandardIconButton`, `FilledIconButton`, `FilledTonalIconButton`, or `OutlinedIconButton`. An icon button shows only its `icon`, and its `name` is its accessible name |

A button group keeps every other field and doesn't show it. The block stores no name of its own: the heading right above it names the group. Every button is small and round, and none is a toggle.

A button group sizes its buttons to their labels and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout/grids-spacing/grids.md#column-span).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`

## What's missing

None.

## Open questions

None.
