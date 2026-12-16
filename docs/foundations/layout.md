# Layout

A block's `componentType`, `columnSpan`, and `breakpoints` say which component shows its entries and how wide they are at each window size

A block that shows a list at compact, filled cards from medium, and a data table from expanded, as JSON in the `data` column of its row. Its entries are left out:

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

`componentType` names the component and variant that shows a block. Its value is the variant's name, written like a schema.org type name:

| Component | Values |
| :--- | :--- |
| Card | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| Carousel | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| List | `StandardList`, `SegmentedList` |
| Button group | `StandardButtonGroup`, `ConnectedButtonGroup` |
| Expandable list | `StandardExpandableList`, `SegmentedExpandableList` |
| Data table | `DataTable` |
| Steps | `Steps` |

- **No data lost:** changing a block's `componentType` or an `item`'s `@type` keeps every field. A field the new type doesn't show comes back when you switch back, and an `item` that stops being a `Product` keeps its `offers`
- **Unnamed variant:** when a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- **Own component in code:** a variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page

## Grid

Most components place their entries on the column grid, which has 4 columns at compact, 8 at medium and expanded, and 12 at large and extra-large, as Material 3's layout grid shows. `columnSpan` sets how many grid columns each entry is wide, and the number of entries in a row follows from it:

| `columnSpan` | Compact (4) | Medium and expanded (8) | Large and extra-large (12) |
| :--- | :--- | :--- | :--- |
| 4 | 1 per row | 2 per row | 3 per row |
| 2 | 2 per row | 4 per row | 6 per row |

- **Default:** without `columnSpan`, the component's default applies. A card is 4 columns wide, and a list row is the full width. Each component page gives its default
- **Never wider than the grid:** at compact, an entry 6 columns wide fills the 4 columns
- **Vertical list:** one entry per row, at full width
- **Not used:** a carousel, a data table, steps, and a button group ignore `columnSpan`. A carousel scrolls its entries in one row, a button group sizes its buttons to their labels, and a data table and steps keep their own structure. They keep the value, so it comes back when you change back. Steps will use it after a redesign
- **In the editor:** a writer chooses how many entries sit in a row, and the CMS stores the width that gives it
- **Filter chips:** a block on the grid can show its entries' tags or categories as [filter chips](../components/chip/filter.md) above the entries. Choosing one narrows the block to the entries with that tag or category, on the same page. `filterBy` sets which: `keywords` or `category`. Without it, the block shows no filter chips. Filtering by tag and category is core

## Breakpoints

Compact comes first. The block's `componentType`, `columnSpan`, `cardMedia`, `listMedia`, `scrollEffect`, and `numberOfItemsShown` set what a compact window shows, and `breakpoints` holds only the changes. A change starts at its breakpoint and holds for every larger one until a later change replaces it. A change to a smaller size therefore reaches every larger size that has not changed the same field.

In the example at the top of this page:

- **Compact:** a list
- **Medium:** filled cards, two to a row
- **Expanded, large, and extra-large:** a data table

The data stays the same, because every component reads the same entries.

### Header, footer, and sidebar

The header, footer, and sidebar globals, and the menu, have `breakpoints` too, with the same rule: compact is the base, and `breakpoints` holds only the changes. A change can set the global's `componentType` and its `text`, and the header's `scrollBehavior` and `readingProgress`. On the menu, a change can set `nesting`, `tabs`, and `openFrom`. A change to `text` replaces the whole text from that window size up, so a larger window can place other blocks. A header with a small app bar at compact and a medium flexible app bar from medium, with an extra block from medium:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "text": "::block{#b2k5}",
  "breakpoints": {
    "medium": {
      "componentType": "MediumFlexibleAppBar",
      "text": "::block{#b2k5}\n\n::block{#b3n8}"
    }
  }
}
```

The sidebar shows only on a template that has `sidebar: true`. See [Templates](content-types.md#templates).

## Inside a component

A block's `breakpoints` choose a component for each window size. Inside a component, the layout follows the component's own container: a card grid, a table, or a navigation bar changes with the width it has, which a sidebar or an aside makes narrower than the window.

- **Container queries:** a component uses `@container` for its own layout, and `@media` only for what depends on the window or the person, like `prefers-reduced-motion`
- **Viewport units:** a height that depends on the window uses `dvh`, not `vh`, so a phone's address bar doesn't break it
- **Type and space:** `clamp()` with a font-relative unit, so text keeps its range on extreme windows

## Color

- **Container color:** `containerColor` is the entry's background, the CSS `background-color`. Its value is a color role, like `tertiary-container`. Only components with a container use it, and the others keep it
- **Content color:** the CSS `color` of the text and icons isn't stored. It follows from the container color, the way the color roles pair them, so `tertiary-container` gets `on-tertiary-container`. Text stays readable, and the base theme keeps WCAG 2.2 AA contrast
- **Icon color:** `iconColor` is the one exception. An icon that should stand out takes its own color role

## Where each part shows

Each component shows the parts of an entry in its own places. A `-` means the component keeps the part but doesn't show it, so it shows again when you change back.

| Component | Icon | Image or video | Avatar | `name` | `disambiguatingDescription` | `description` | Price | Unit | `url` | Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading media | Leading avatar | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu |
| Expandable list | Leading icon | Leading media | Leading avatar | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part |
| Card | Media | Media | Thumbnail, or full media | Headline | Subhead | Supporting text | - | - | Whole card | Action area, when the card has no `url` |
| Carousel | Media | The item | Thumbnail, or the full item | Brief text | Subhead | Supporting text | - | - | Whole item | Action area, when the item has no `url` |
| Data table | Media column | Media column | Circle in the media column | A column | A column | A column | A column | A column | On the `name` cell | Last column |

### Data table columns

A data table shows a column for each field its entries have, in this order, and leaves out a column that's empty in every row:

1. The media, then `name`, `disambiguatingDescription`, `description`, the price, and its unit
2. Then each `additionalProperty`, with its `name` as the column header, in the order of the first entry
3. The buttons last

A value for the Storage column, as JSON in the entry's `item`:

```json
{ "additionalProperty": [{ "@type": "PropertyValue", "@id": "x4s9", "name": "Storage", "value": "100 GB" }] }
```

Use `additionalProperty` only for values the CMS has no field for. A value that has a field, like `startDate` on an `Event` or the price in `offers`, goes in that field.

A table is either a simple Markdown table in the page's text, or a data table block. A table a writer pastes or types stays Markdown, and the writer can turn it into a data table block, which stores it as entries:

- **Row:** an entry
- **First column:** the entry's `name`
- **Every other column:** an `additionalProperty`, with the column's header as its `name`

Blocks are edited inline, so a writer edits it like any table.

## Read more

- [Data model](data-model.md), for blocks, entries, and the [fields Morpheme adds to schema.org](data-model.md#deviations-from-schemaorg), like `componentType`, `columnSpan`, and `containerColor`
- [Media](media.md), for the images and videos a component shows
- [Content types](content-types.md), for the `item` types and the price
- [Blocks](../develop/blocks.md), for each block and the components that show it
- [Components](https://m3.material.io/components) in Material 3, the components and variants that `componentType` names
- [Cards](https://m3.material.io/components/cards/specs), [Carousel](https://m3.material.io/components/carousel/overview), [Lists](https://m3.material.io/components/lists/overview), and [Button groups](https://m3.material.io/components/button-groups/overview) in Material 3, the variants in the component type table

## What's missing

- A check of the `componentType` values against the live Material 3 tabs.

## Open questions

None.
