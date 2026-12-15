# Expandable list

An expandable list shows each entry of an `ItemList` as a row that opens to show its text, in one of two variants: standard or segmented

- Use an expandable list for rows whose text should open on demand, such as questions and answers
- Two variants: standard, segmented
- Every row reads the same entry data, so the variant you use depends on style alone
- `singleOpen` keeps one row open at a time

## Variants

There are two expandable list variants. Each reads the same data, so the variant you use depends on style alone.

| Variant | `componentType` |
| :--- | :--- |
| [Standard expandable list](standard.md) | `StandardExpandableList` |
| [Segmented expandable list](segmented.md) | `SegmentedExpandableList` |

## When to use an expandable list

1. Use an expandable list for a list of questions and answers, or for details people open one at a time
2. Use a [list](../list/overview.md) when the text of each row should always be visible
3. Use a [card](../card/overview.md) when each entry needs media and its own surface
4. Use a [table](../table/overview.md) when people compare the same values across entries

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Summary | `name` | The row's label, which opens and closes it |
| Leading media | `image`, `video`, `icon` | An avatar, an image, a video thumbnail, or an icon |
| Body | `description`, `url`, `potentialAction` | The text that opens, with a Read more button and buttons |
| Expand icon | None | An icon that shows whether the row is open |

## Example

A `StandardExpandableList` block with one question, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "item": { "@type": "Question", "name": "Can I use my own domain?", "description": "Yes. Add it in the site's settings and point its DNS to Morpheme." } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `Question`
- [List](../list/overview.md), for rows whose text is always visible
- [Overview](https://m3.material.io/components/lists/overview), [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), and [Accessibility](https://m3.material.io/components/lists/accessibility) of expandable lists in Material 3

## What's missing

None.

## Open questions

None.
