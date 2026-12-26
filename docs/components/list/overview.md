# List

A list block shows each entry of an `ItemList` as a row, in one of two styles: standard or segmented

- Use a list for entries that are short rows that people scan
- Two variants: standard, segmented
- Every row reads the same entry data, so the variant you use depends on style alone
- `numberOfItemsShown` sets how many rows show before **Show more**
- `supportingTextLines` cuts supporting text off after 1, 2, or 3 lines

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
| Supporting text | `description` | The text below the label, cut off at `supportingTextLines` lines |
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

## How many lines a row has

A row has a label and, when the entry has a `description`, supporting text below it. Both can wrap or be cut off, and Material 3 limits supporting text to one to three lines, so the block sets the limit.

- **Setting:** the block's `supportingTextLines` is how many lines of supporting text a row shows: `1`, `2`, or `3`. The default is `2`, and the label doesn't count. `breakpoints` can change it, like 1 line on a phone and 3 on a computer
- **Cut off, not cut short:** the text is cut off only where it's shown, with an ellipsis. The entry keeps all of its `description`, and a screen reader reads all of it
- **Alignment:** a row with more than one line of supporting text, or an overline, aligns its leading and trailing parts to the top

## A checklist

A checklist is a list whose entries each have `icon` set to `check_circle`, with only a `name`, like the points a service includes. Two columns appear where there is room, from `columnSpan`.

A writer can also type a check list in a page's text, with `- [x]` for a done item and `- [ ]` for an open one. The site shows a [checkbox](../checkbox/overview.md) before each item: filled with a check when it's done, and empty when it's open. A visitor can't change it.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`
- [Expandable list](../expandable-list/overview.md), for rows that open to show more
- [Overview](https://m3.material.io/components/lists/overview), [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## What's missing

None.

## Open questions

None.
