# Card

Cards display the entries of a list, with their media, text, and actions

- Use cards for entries that each have a subject, such as a feature, a product, or a post
- Three variants: elevated, filled, outlined
- Every variant reads the same entry data
- A card with a `url` is a link, and a card without one holds its own buttons
- Cards sit on the layout grid and adapt to the window size

## Variants

There are three card variants. Each reads the same data, so the variant you use depends on style alone.

| Variant | `componentType` | Separation from the background |
| :--- | :--- | :--- |
| [Elevated card](elevated.md) | `ElevatedCard` | A shadow |
| [Filled card](filled.md) | `FilledCard` | A filled container |
| [Outlined card](outlined.md) | `OutlinedCard` | An outline |

## When to use a card

A card block is an `ItemList`, so any list of entries can be a card, a list, a carousel, or a table. Switching never drops data. See [Blocks](../../develop/blocks.md#components).

1. Use a card when each entry has its own subject and a few parts, such as an image, a headline, and a button
2. Use a [list](../list/overview.md) when the entries are short rows that people scan
3. Use a [table](../table/overview.md) when people compare the same values across entries
4. Use a [carousel](../carousel/overview.md) when the entries are mostly images and the row scrolls

## Anatomy

A card has one required part, the container. Every other part is optional, and each reads one field of the entry.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `containerColor` | The card's surface |
| Media | `image`, `video`, `icon` | A thumbnail, the full image, a video, or an icon |
| Headline | `name` | The subject of the card |
| Subhead | `disambiguatingDescription` | One short line below the headline |
| Supporting text | `description` | The body text |
| Actions | `potentialAction`, `moreText` | Buttons, or one text button that opens the `url` |
| Divider | `divider` | A line above the buttons |

## Example

A block that shows two entries as outlined cards:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e1a7", "position": 1, "item": { "@type": "Thing", "name": "Fast", "description": "Pages are served from the edge.", "url": "/speed/" } },
    { "@type": "ListItem", "@id": "e2c4", "position": 2, "icon": "shield", "item": { "@type": "Thing", "name": "Safe", "description": "There's no plugin to attack." } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Blocks](../../develop/blocks.md), for the kinds of blocks and the components that show their entries
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Cards](https://m3.material.io/components/cards/overview) in Material 3, for when to use cards and their variants

## What's missing

None.

## Open questions

None.
