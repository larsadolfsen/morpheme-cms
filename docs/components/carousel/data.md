# Carousel

What a carousel stores and reads: its names, values, and fields

## Block and entries

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `type` column | Block | Text | Yes | `ItemList` |
| `@type` | Block | Text | Yes | `ItemList` |
| `@id` | Block | ID | Yes | A short ID from the editor, like `b4m9`. Never changes. The `id` column |
| `componentType` | Block | Text | Yes | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, or `FullScreenCarousel` |
| `itemListElement` | Block | List of `ListItem` | One of this or `source` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` |
| `imageOpensIn` | Block | Text | No | How an item's image opens when a visitor chooses it: `none`, `lightbox`, `gallery`, or `link`. `none` opens nothing, `lightbox` opens it in the [lightbox](full-screen.md#lightbox), `gallery` opens a full-screen gallery page, and `link` follows the entry's `url`. Without it, the theme's default applies, and a theme that doesn't provide the chosen way opens the gallery page. See [Themes](../../develop/themes.md#defaults-a-theme-sets) |
| `url` | `item` | Path | No | A path to a page with all the entries |
| `breakpoints` | Block | Object | No | The changes from a breakpoint upward, like another `componentType` on wider screens |
| `source` | Block | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` |
| `numberOfItems` | Block | Number | No | How many entries the site reads from `source`, like `3` |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `bolt` |
| `iconColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary` |
| `containerColor` | `ListItem` | Text | No | A container color from [Color pairs](../../data/entries-and-item-types.md#color-pairs), like `tertiary-container` |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` |
| `name` | `item` | Text | Yes | The brief text, as plain text |
| `disambiguatingDescription` | `item` | Text | No | The subhead, one short line |
| `description` | `item` | Text | No | The supporting text, as plain text |
| `image` | `item` | Reference | No | A reference to a media record, like `{ "@id": "m1fa" }` |
| `video` | `item` | `VideoObject` | No | A `VideoObject` |
| `url` | `item` | Path | No | A path, like `/speed/` |
| `potentialAction` | `item` | List of actions | No | The buttons, each with `name`, `target`, and a button `componentType` |

See [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg), [ItemList](https://schema.org/ItemList), and [ListItem](https://schema.org/ListItem).

## Example

A `MultiBrowseCarousel` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "image": {
          "@id": "m1fa",
          "description": "A runner crossing a finish line"
        },
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "There's no plugin to attack.",
        "image": {
          "@id": "m2sa",
          "description": "A padlock on a wooden door"
        },
        "url": "/security/"
      }
    }
  ]
}
```

## Fields

A carousel reads the entry's `ListItem` and its `item`, as [Data model](../../data/overview.md) describes. "Card" means only an item the carousel draws as a card, in the uncontained layouts.

| Field | On | Shown as |
| :--- | :--- | :--- |
| `image`, `video` | `item` | The item. An image always fills its item, as Material 3 shows carousel items |
| `icon`, `iconColor` | `ListItem` | The item's media |
| `name` | `item` | The brief text |
| `disambiguatingDescription` | `item` | The subhead, on a card |
| `description` | `item` | A card's line of text under its title |
| `url` | `item` | The whole item is a link to it |
| `potentialAction` | `item` | The action area, on a card without a `url` |
| `containerColor` | `ListItem` | The card's container color. The text and icons take the matching content color |

A carousel keeps the `item`'s price and doesn't show it. The block stores no name: the carousel's accessible name is the heading right above it, with `aria-labelledby`.

A carousel scrolls its items in one row and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout/grids-spacing/grids.md#column-span).

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`

## What's missing

None.

## Open questions

None.
