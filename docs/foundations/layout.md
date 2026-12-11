# Layout

A block's `componentType`, `columnSpan`, and `breakpoints` say which component shows its entries and how wide they are at each window size.

A block that shows a list at compact, filled cards from medium, and a data table from expanded, as JSON in the `data` column of its row, with its entries left out:

```json
{
  "@type": "ItemList",
  "@id": "b9w4",
  "componentType": "StandardList",
  "breakpoints": {
    "medium": {
      "componentType": "FilledCard",
      "columnSpan": 4
    },
    "expanded": {
      "componentType": "DataTable"
    }
  }
}
```

## Component type

`componentType` says which component and variant shows a block. Its value is the variant's name, written like a schema.org type name:

| Component | Values |
| :--- | :--- |
| Card | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| Carousel | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| List | `StandardList`, `SegmentedList` |
| Button group | `StandardButtonGroup`, `ConnectedButtonGroup` |
| Expandable list | `StandardExpandableList`, `SegmentedExpandableList` |
| Data table | `DataTable` |
| Steps | `Steps` |

- Data is never removed when a type changes. Changing a block's `componentType` or an `item`'s `@type` keeps every field. A field the new type doesn't show comes back when you switch back. An `item` that stops being a `Product` keeps its `offers`
- When a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- A variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page

## Grid

Most components place their entries on the column grid. The grid has 4 columns at compact, 8 at medium, and 12 at expanded and wider. `columnSpan` is how many grid columns each entry is wide, so the number of entries in a row follows from it:

| `columnSpan` | Compact (4) | Medium (8) | Expanded and wider (12) |
| :--- | :--- | :--- | :--- |
| 4 | 1 per row | 2 per row | 3 per row |
| 2 | 2 per row | 4 per row | 6 per row, like a grid of photos |

- Without `columnSpan`, the component's default applies. A card is 4 columns wide, and a list row the full width. Cards that show only an image, 2 columns wide, make a grid of photos. Each component page gives its default
- An entry is never wider than the grid. At compact, an entry 6 columns wide fills the 4 columns
- One entry per row, at full width, is a vertical list
- A carousel, a data table, steps, and a button group don't use `columnSpan`. A carousel scrolls its entries in one row, a button group sizes its buttons to their labels, and a data table and steps keep their own structure. They keep the value, so it comes back when you change back. Steps will use it after a redesign
- In the editor, a writer chooses how many entries sit in a row, and the CMS stores the width that gives it

## Breakpoints

Compact comes first. The block's `componentType`, `columnSpan`, `cardMedia`, `listMedia`, and `numberOfItemsShown` are what a compact window shows, and `breakpoints` holds only changes. A change starts at its breakpoint and holds for every larger one, until a later change replaces it.

In the example at the top of this page, compact shows a list. Medium shows filled cards, two to a row. Expanded, large, and extra-large show a data table. The data never changes, because every component reads the same entries.

A card block can show each image as a thumbnail on a phone and as a full image on a larger screen:

```json
{
  "@type": "ItemList",
  "@id": "b4c8",
  "componentType": "FilledCard",
  "cardMedia": "Thumbnail",
  "breakpoints": { "expanded": { "cardMedia": "Image" } }
}
```

## Color

- `containerColor` is the entry's background, the CSS `background-color`. Its value is a color role, like `tertiary-container`. Only components with a container use it, and the others keep it
- The content color, the CSS `color` of the text and icons, isn't stored. It follows from the container color, the way the color roles pair them, so `tertiary-container` gets `on-tertiary-container`. Text stays readable, and the base theme keeps WCAG 2.2 AA contrast
- `iconColor` is the one exception. An icon that should stand out takes its own color role

## Where each part shows

Each component shows the parts of an entry in its own places. `-` means the component keeps the part and doesn't show it, so it shows again when you change back.

| Component | Icon | Image or video | Avatar | `name` | `disambiguatingDescription` | `description` | Price | Unit | `url` | Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading media | Leading avatar | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu |
| Expandable list | Leading icon | Leading media | Leading avatar | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part |
| Card | Media | Media | Thumbnail, or full media | Headline | Subhead | Supporting text | - | - | Whole card | Action area, when the card has no `url` |
| Carousel | Media | The item | Thumbnail, or the full item | Brief text | Subhead | Supporting text | - | - | Whole item | Action area, when the item has no `url` |
| Data table | Media column | Media column | Circle in the media column | A column | A column | A column | A column | A column | On the `name` cell | Last column |

### Data table columns

A data table shows a column for each field its entries have, and leaves out a column that's empty in every row:

1. The media, then `name`, `disambiguatingDescription`, `description`, the price, and its unit, in that order
2. Then each `additionalProperty`, with its `name` as the column header, in the order of the first entry
3. The buttons last

A value for the Storage column, as JSON in the entry's `item`:

```json
{ "additionalProperty": [{ "@type": "PropertyValue", "name": "Storage", "value": "100 GB" }] }
```

`additionalProperty` is only for values the CMS has no field for. A value that has a field, like `startDate` on an `Event` or the price in `offers`, is stored in that field.

Every table is a data table block. A table the writer pastes or types, or one from an import, becomes one automatically. Each row is an entry, the first column its `name`, and every other column an `additionalProperty` with the column's header as its `name`. Blocks are edited inline, so the writer edits it like any table.

## Read more

- [Data model](data-model.md), for blocks, entries, and the [fields Morpheme adds to schema.org](data-model.md#deviations-from-schemaorg), like `componentType`, `columnSpan`, and `containerColor`
- [Media](media.md), for the images and videos a component shows
- [Content types](content-types.md), for the `item` types and the price
- [Collections](../develop/collections.md), for each block and the components that show it
- [Components](https://m3.material.io/components) in Material 3, the components and variants that `componentType` names
- [Cards](https://m3.material.io/components/cards/specs), [Carousel](https://m3.material.io/components/carousel/overview), [Lists](https://m3.material.io/components/lists/overview), and [Button groups](https://m3.material.io/components/button-groups/overview) in Material 3, the variants in the component type table

## Notes

- The code stores the variant in fields like `design` on cards, not in `componentType` (`src/standard/cards/view.ts`)
- The `componentType` values come from the docs' variant pages. Check them against the live Material 3 tabs
- Material 3 has no expandable list. The owner approved `StandardExpandableList`, `SegmentedExpandableList`, `DataTable`, and `Steps` as Morpheme's own names
- The 3 December spec numbered the table's columns 1 to 5 and kept more in `cells`. Columns now follow the fields the entries have, and extra values are `additionalProperty`
- schema.org lists `additionalProperty` on some types, like `Product` and `Place`. Check which, and whether it's a deviation on the others
- The parts and where they show come from the owner's approved spec, `docs/superpowers/specs/2026-12-03-shared-item-design.md` (branch `lightbox-a3-0-19-9`), with schema.org names
- The grid's column counts come from Material 3's Grids & spacing figures, read 2026-12-11: 4 columns on a compact screen and 8 on a foldable or tablet in the alt text, and 12 in the browser figure, which has no alt text with the number
