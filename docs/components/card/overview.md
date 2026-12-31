# Card

Cards display the entries of a list, with their media, text, and actions

- Use cards for entries that each have a subject, such as a feature, a product, or a post
- Three variants with a frame, elevated, filled, and outlined, and one without, plain
- The image goes on top or at the side
- Every variant reads the same entry data
- A card with a `url` is a link, and a card without one holds its own buttons
- Supporting text is a short summary, cut off at a set number of lines
- A card with a long `text` opens it in a detail view
- Cards sit on the layout grid and adapt to the breakpoint

## Variants

There are four card variants. Each reads the same data, so the variant you use depends on style alone.

| Variant | `componentType` | Separation from the background |
| :--- | :--- | :--- |
| [Elevated card](elevated.md) | `ElevatedCard` | A shadow |
| [Filled card](filled.md) | `FilledCard` | A filled container |
| [Outlined card](outlined.md) | `OutlinedCard` | An outline |
| [Plain card](plain.md) | `PlainCard` | None. The [Image and text block](../../develop/blocks/image-and-text/overview.md) uses it, and the [Cards block](../../develop/blocks/cards/overview.md) offers the other three |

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
| Container | `containerColor` | The card's surface. A plain card's container is invisible |
| Media | `image`, `video`, `icon` | A thumbnail, the full image, a video, or an icon, on top or at the side, as `mediaPlacement` says |
| Headline | `name` | The subject of the card |
| Subhead | `disambiguatingDescription` | One short line below the headline |
| Supporting text | `description` | A short summary, cut off at `supportingTextLines` lines |
| Actions | `potentialAction`, `moreText` | Buttons, or one text button that opens the `url` |
| Divider | `divider` | A line above the buttons |
| Detail view | `text` | The long text, in a dialog the card opens |

## Short on the card, long in the detail view

A card is an entry point into deeper detail, so it holds a short summary and nothing more. The long content has its own field and its own place:

- **On the card:** `description` is the supporting text, a summary of a sentence or two. The block's `supportingTextLines` cuts it off after 1, 2, or 3 lines. The cut-off is only how it's shown, and the entry keeps the whole text
- **In the detail view:** `text` is the long content, in Markdown. A card whose `item` has a `text` opens it in a [dialog](../dialog/overview.md) when a visitor chooses the card. See [Detail view](data.md#detail-view)
- **Same on every entry:** every entry can hold a `text`, so a block that doesn't open a detail view, like a list, still keeps it

Opening a card is a [behavior](../../develop/layers.md#behaviors), so the same one works on a list row or a table row that a block turns it on for.

## Example

A block that shows two entries as outlined cards:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e1a7", "position": 1, "item": { "@type": "Thing", "name": "Fast", "description": "Pages are served from the edge.", "url": "/speed/" } },
    { "@type": "ListItem", "@id": "e2c4", "position": 2, "icon": "shield", "item": { "@type": "Thing", "name": "Safe", "description": "There's no plugin to attack.", "text": "A site has no plugins to update, so there's nothing for an attacker to find.\n\n## What runs\n\nOnly the pages and the apps you install." } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Blocks](../../develop/blocks.md), for the kinds of blocks and how to make one
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`
- [Behaviors](../../develop/layers.md#behaviors), for how a behavior like opening a card is kept in its own code
- [Dialog](../dialog/overview.md), for the detail view on a larger window and on a phone
- [Cards](https://m3.material.io/components/cards/overview) in Material 3, for when to use cards and their variants

## What's missing

None.

## Open questions

None.
