# List

A list block shows each entry of an `ItemList` as a row, in one of two styles: standard or segmented

- Use a list for entries that are short rows that people scan
- Two variants: standard, segmented
- Every row reads the same entry data, so the variant you use depends on style alone
- `numberOfItemsShown` sets how many rows show before **Show more**

## Variants

There are two list variants. Each reads the same data, so the variant you use depends on style alone.

| Variant | `componentType` |
| :--- | :--- |
| [Standard list](standard.md) | `StandardList` |
| [Segmented list](segmented.md) | `SegmentedList` |

The two values are the two styles of the expressive list. Changing `componentType` between them changes only how the rows look.

## When to use a list

1. Use a list for rows with a label, supporting text, and optionally media or a trailing action
2. Use a [card](../card/overview.md) when each entry needs its own text and media on a surface
3. Use a [table](../table/overview.md) when people compare the same values across entries
4. Use an [expandable list](../expandable-list/overview.md) when the text of a row should open on demand

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `containerColor` | The row's surface |
| Leading media | `image`, `video`, `icon` | An avatar, an image, a video thumbnail, or an icon |
| Overline | `disambiguatingDescription` | One short line above the label |
| Label | `name` | The row's text |
| Supporting text | `description` | The text below the label |
| Trailing | `offers`, `potentialAction` | The price, or an icon button or a menu |

## Example

A `StandardList` block with one entry, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "StandardList",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e1a7", "position": 1, "icon": "bolt", "item": { "@type": "Thing", "name": "Fast", "description": "Pages are served from the edge.", "url": "/speed/" } }
  ]
}
```

## A checklist

A checklist is a list whose entries each have `icon` set to `check_circle`, with only a `name`, like the points a service includes. Two columns appear where there is room, from `columnSpan`. A writer can also type a list in the page's text with `- [x]` for each point, and the site shows the same checks.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Expandable list](../expandable-list/overview.md), for rows that open to show more
- [Overview](https://m3.material.io/components/lists/overview), [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## What's missing

None.

## Open questions

None.
