# Collections

Every list of entries on a page, from cards to a data table, is one `ItemList` block whose `componentType` decides how it looks.

A `FilledCard` block with 2 entries, as JSON in the `data` column of its [row](data.md#rows):

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages open in a moment.",
        "image": {
          "@id": "m3q7z"
        },
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "icon": "shield",
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "Built to keep your content safe."
      }
    }
  ]
}
```

## The block

| Field | Value |
| :--- | :--- |
| `itemListElement` | The entries, in order |
| `componentType` | The component and variant that shows the entries, like `FilledCard`. See [Components](#components) |
| `columnSpan` | How many grid columns each entry is wide |
| `breakpoints` | Changes from a breakpoint upward, like another `componentType` on wider screens |
| `url` | A path to a page with all the entries |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like the steps of a process |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement`. See [Read entries](#read-entries) |
| `numberOfItems` | How many entries the site reads from the `source` |

A block stores no heading or intro of its own. They're the page's own text, written right above the block, and the site names the list for screen readers from that heading with `aria-labelledby`.

## Entries

Every entry is a `ListItem` with two parts. The `ListItem` says how the entry looks in the list, and its `item` says what the content is:

| Part | Fields |
| :--- | :--- |
| `ListItem` | `position`, `icon`, `containerColor`, `iconColor`, `divider` |
| `item` | `@type`, `name`, `disambiguatingDescription`, `description`, `url`, `image`, `video`, `offers`, `potentialAction` |

- An image is a reference to its media record, like `{ "@id": "m3q7z" }`. The record holds the file and its alt text in `description`. Whether an image only decorates is its `decorative` setting, never an empty `description`
- An entry about a page or post holds only the page's `@id` in its `item`, so it always shows the page as it is now
- `item` has the most specific schema.org type the content is, like `Product`, `Event`, `Question`, or `HowToStep`, and `Thing` when there's none. The type says what the content is, never how it looks

Every component reads these same fields. The [data model](../foundations/data-model.md#entries) describes each one and where each component shows it.

## Components

`componentType` is the component's name for the variant, written like a schema.org type name:

| Component | `componentType` |
| :--- | :--- |
| [Card](../components/card/overview.md) | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| [Carousel](../components/carousel/overview.md) | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| [List](../components/list/overview.md) | `StandardList`, `SegmentedList` |
| [Button group](../components/button-group/overview.md) | `StandardButtonGroup`, `ConnectedButtonGroup` |
| [Expandable list](../components/expandable-list/overview.md) | `StandardExpandableList`, `SegmentedExpandableList` |
| [Data table](../components/table/overview.md) | `DataTable` |
| [Steps](../components/steps/overview.md) | `Steps` |

- The editor's insert menu offers each component as its own choice
- Changing `componentType` keeps every field of every entry. A field the new component doesn't show comes back when you switch back
- Images are entries too. Cards that show only an image, 2 columns wide, make a grid of photos, and changing `componentType` makes them a carousel

## Read entries

A block can read its entries from the site instead of storing them. A `FilledCard` block that shows the 3 newest posts, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

- A block has either `source` or `itemListElement`, never both
- It changes into any other component like a block with stored entries
- The site reads the entries from the collection's index, so it never opens each post

## Read more

- [Data model](../foundations/data-model.md): every field of a block and an entry, the item types, and where each component shows each part
- [Data](data.md): how each block is stored as a row and how a site reads it
- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org: the types behind a block and its entries
- [Cards](https://m3.material.io/components/cards), [Carousel](https://m3.material.io/components/carousel), and [Lists](https://m3.material.io/components/lists) in Material 3: when to use each component and its variants

## Notes

- The code doesn't store blocks this way yet. A block is a `<div data-block="cards" data-props="…">` in the page's Markdown (`demo/src/content/pages/blocks-cards.md`), named by its block folder in `theme/blocks/` (`cards`, `list`, `table`, `carousel`, `imagegrid`, `testimonials`, `pricecards`, `steps`, `expand`, `posts`, `buttons`), with the variant in fields like `design` and a heading of its own (`src/standard/cards/view.ts`)
- Testimonials and price cards aren't components. Each becomes an app, per the [decisions](../foundations/decisions.md)
- The carousel's Show all is a button, not a link to the block's `url` (`theme/blocks/carousel/View.tsx:247-251`). No other block has a Show all (`theme/blocks/`)
