# Steps

What steps store and read: their names, values, and fields

## Block and entries

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Block | Text | Yes | `ItemList` |
| `@type` | Block | Text | Yes | `ItemList` |
| `@id` | Block | ID | Yes | A short ID from the editor, like `b4m9`. Never changes. The `id` column |
| `componentType` | Block | Text | Yes | `Steps` |
| `itemListElement` | Block | List of `ListItem` | One of this or `source` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` |
| `itemListOrder` | Block | Text | No | `https://schema.org/ItemListOrderAscending` |
| `source` | Block | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` |
| `numberOfItems` | Block | Number | No | How many entries the site reads from `source`, like `3` |
| `position` | `ListItem` | Number | Yes | The step's number, like `1` |
| `item` | `ListItem` | Object | Yes | The content, a `HowToStep` |
| `name` | `item` | Text | Yes | The step's heading, as plain text |
| `description` | `item` | Text | No | The step's text, as plain text |

See [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg), [ItemList](https://schema.org/ItemList), and [ListItem](https://schema.org/ListItem).

## Example

A `Steps` block with 3 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "Steps",
  "itemListOrder": "https://schema.org/ItemListOrderAscending",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "HowToStep",
        "name": "Install",
        "description": "Run the installer and open the editor."
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "HowToStep",
        "name": "Write",
        "description": "Add a page and write its first block."
      }
    },
    {
      "@type": "ListItem",
      "position": 3,
      "item": {
        "@type": "HowToStep",
        "name": "Publish",
        "description": "Publish the site from the editor."
      }
    }
  ]
}
```

## Fields

Steps read the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `position` | `ListItem` | The step's number |
| `name` | `item` | The step's heading |
| `description` | `item` | The step's text |

Steps keep every other field and don't show it, the `item`'s `url` included. `itemListOrder` is `https://schema.org/ItemListOrderAscending`, because the order is a sequence.

Steps run in one ordered list and don't use `columnSpan`. They keep the value. See [Grid](../../foundations/layout/grids-spacing/grids.md#column-span).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `HowToStep`

## What's missing

- How steps use `columnSpan`, so they can sit on the grid, like side by side on a wide screen. That needs a redesign of the component first.

## Open questions

None.
