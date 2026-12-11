# Data model

Morpheme stores all content as schema.org data, and every block on a page is a list of items.

```block
"@type": ItemList
componentType: OutlinedCard
name: Plans
itemListElement:
  - "@type": ListItem
    position: 1
    icon: bolt
    item:
      "@type": Thing
      name: Fast
      disambiguatingDescription: Built for speed
      description: Pages are static and served from the edge.
      url: /speed/
  - "@type": ListItem
    position: 2
    item:
      "@type": Product
      name: Pro
      description: Everything in Basic, plus a custom domain.
      image: /media/pro.webp
      offers:
        price: 19
        priceCurrency: EUR
        priceSpecification:
          unitText: per month
      potentialAction:
        - name: Buy Pro
          target: /buy/pro/
```

## Content types

Each page, post, and product has a schema.org type. Its fields use that type's names.

| Content | Type | Fields it adds |
| :--- | :--- | :--- |
| Page | `WebPage` | |
| Post | `BlogPosting` | `datePublished`, `author` |
| Product | `Product` | `offers` |

Every type shares `name`, `description`, `image`, and `url`. For files and folders, see [Data](../develop/data.md).

## Blocks

A block is an `ItemList`, a list of data. Cards, a carousel, a list, a table, and steps are all an `ItemList`.

| Field | Value |
| :--- | :--- |
| `itemListElement` | The items, in order |
| `componentType` | The Material 3 component and variant that shows the items in a compact window |
| `layout` | The layout that places the items, like `Feed` |
| `columns` | How many items sit in a row in a compact window |
| `breakpoints` | Changes from a breakpoint upward |
| `name` | The list's name, which screen readers announce |
| `url` | A path to a page with all the items |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like steps |

## Entries

Every entry in a list is a `ListItem`, whatever component shows it. An entry has two parts. The `ListItem` says how the entry looks in the list, and its `item` says what the content is.

| Part | Field | Holds |
| :--- | :--- | :--- |
| `ListItem` | `position` | The entry's place in the list |
| `ListItem` | `icon` | A Material Symbols icon |
| `ListItem` | `containerColor` | The background's Material 3 color role, like `tertiary-container` |
| `ListItem` | `iconColor` | The icon's Material 3 color role, like `tertiary`, when the icon stands out |
| `ListItem` | `divider` | A line above the entry's buttons |
| `item` | `@type` | What the content is |
| `item` | `name` | The headline |
| `item` | `disambiguatingDescription` | The subhead, one short line |
| `item` | `description` | The supporting text |
| `item` | `url` | The page the entry opens |
| `item` | `image` | An image, also shown as an avatar when the block says so |
| `item` | `video` | A video |
| `item` | `offers` | The price, its currency, and its unit |
| `item` | `potentialAction` | The buttons, each with a `name` and a `target` |

Every component reads these same fields. A field a component doesn't know is kept and published, and isn't shown.

## Where each part shows

`-` means the component keeps the part and doesn't show it, so it shows again when you change back.

| Component | Icon | Image or video | Avatar | `name` | `disambiguatingDescription` | `description` | Price | Unit | `url` | Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading media | Leading avatar | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu |
| Expandable list | Leading icon | Leading media | Leading avatar | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part |
| Card | Media | Media | Thumbnail, or full media | Headline | Subhead | Supporting text | - | - | Whole card | Action area, when the card has no `url` |
| Carousel | Media | The item | Thumbnail, or the full item | Brief text | Subhead | Supporting text | - | - | Whole item | Action area, when the item has no `url` |
| Data table | Media column | Media column | Circle in the media column | Column 1 | Column 2 | Column 3 | Column 4 | Column 5 | On the `name` cell | Last column |
| Image grid | The item | The item | The item, full size | Caption | - | - | - | - | - | - |

## Item types

`item` can be any schema.org type. Use the most specific type the content is:

| Type | Use it when the content is | Fields it adds |
| :--- | :--- | :--- |
| `Thing` | Anything without a more specific type | |
| `Product` | Something for sale | `offers` |
| `Service` | Work someone does for a price | `offers` |
| `Event` | Something that happens at a time | `startDate`, `endDate`, `location`, `offers` |
| `BlogPosting` | A post | `datePublished`, `author` |
| `Review` | A quote from a customer | `author` |
| `Question` | A question, with its answer in `description` | |
| `HowToStep` | A step in a process | |

A type that comes later, like `Course` or `Recipe`, needs no change to the list or the components.

The type says what the content is, not how it looks. A list of questions stays a list of `Question` items when you show it as cards.

## Media

An entry has at most one media: an `image` or a `video` in its `item`, or an `icon` on the `ListItem`. Whether a card or carousel shows an image as an avatar is a setting of the block.

## Color

- `containerColor` is the entry's background, the CSS `background-color`. Its value is a Material 3 color role, like `tertiary-container`. Only components with a container use it, and the others keep it
- The content color, the CSS `color` of the text and icons, isn't stored. It follows from the container color as Material 3 pairs them, so `tertiary-container` gets `on-tertiary-container`. Text stays readable, and the base theme keeps WCAG 2.2 AA contrast
- `iconColor` is the one exception: an icon that should stand out takes its own color role

## Price

A price is in the `offers` of an `item` whose type takes them, like `Product`, `Service`, or `Event`:

```block
"@type": ListItem
position: 1
item:
  "@type": Product
  name: Pro
  offers:
    price: 19
    priceCurrency: EUR
    priceSpecification:
      unitText: per month
```

- `price` is a number, like `19`, never text like `€19`
- `priceCurrency` is a three-letter ISO 4217 code, like `EUR`, `USD`, or `DKK`
- `priceSpecification.unitText` is the unit, like `per month`
- The site formats the price for the reader

A component without a place for the price doesn't show it, and keeps it. A card never shows a price.

## Layouts

A block has a layout as well as a component. The layout places the entries on the page and says how they change across Material 3's breakpoints: compact, medium, expanded, large, and extra-large.

```block
"@type": ItemList
componentType: StandardList
layout: Feed
breakpoints:
  medium:
    componentType: FilledCard
    columns: 2
  expanded:
    componentType: DataTable
```

- Compact comes first. The block's own `componentType` is what a compact window shows, and the writer can choose any component there
- `breakpoints` holds only changes. A change starts at its breakpoint and holds for every larger one, until a later change replaces it. In the example, compact shows a list, medium shows filled cards two to a row, and expanded, large, and extra-large show a data table
- A layout, like Material 3's Feed, gives starting choices for each breakpoint. Whatever the writer chooses wins over them
- Changing the component at a breakpoint changes no data, because every component reads the same entries

### Columns

`columns` is how many entries sit in a row. The entries are placed on Material 3's column grid, which has 4 columns at compact, 8 at medium, and 12 at expanded and wider. Each entry spans an equal share of the grid:

| Breakpoint | Grid columns | `columns` can be |
| :--- | :--- | :--- |
| Compact | 4 | 1, 2, or 4 |
| Medium | 8 | 1, 2, 4, or 8 |
| Expanded, large, extra-large | 12 | 1, 2, 3, 4, 6, or 12 |

Like `componentType`, `columns` is set at compact and changed only from a breakpoint upward. A layout gives a starting value, and the writer's choice wins

## Component type

`componentType` says which Material 3 component and variant shows a block. Its value is Material 3's name for the variant, written like a schema.org type name:

| Component | Values |
| :--- | :--- |
| Card | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| Carousel | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| List | `StandardList`, `SegmentedList` |
| Button group | `StandardButtonGroup`, `ConnectedButtonGroup` |
| Expandable list | `StandardExpandableList`, `SegmentedExpandableList` |
| Data table | `DataTable` |
| Steps | `Steps` |
| Image grid | `ImageGrid` |

- Data is never removed when a type changes. Changing a block's `componentType` or an `item`'s `@type` keeps every field, and a field the new type doesn't show comes back when you switch back. An `item` that stops being a `Product` keeps its `offers`
- When a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- A variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page

## Values

- Values are plain. A name is a string, a date is an ISO 8601 date, and a price is a number
- An address is a path, like `/pricing/`
- A reference is a name or a path, never a number. `"author": "ada"` points to a person, and `"image": "/media/pro.webp"` points to an image
- `creativeWorkStatus` is `Draft` or `Published`

## Published data

The site writes schema.org JSON-LD for each page from the stored data:

- Paths become full addresses
- A reference becomes the full object, so `"author": "ada"` becomes a `Person`
- `componentType`, `layout`, `columns`, `breakpoints`, `icon`, `containerColor`, `iconColor`, and `divider` are left out, because they say how a block looks, not what the content is
- A field the `item`'s `@type` doesn't take in schema.org, like `offers` on a `Thing`, is left out too. It stays stored

## Deviations from schema.org

schema.org has no field for how a list looks. Morpheme adds eight fields of its own, named in schema.org's style, and uses `video` on more types than schema.org does:

| Field | Value | Why |
| :--- | :--- | :--- |
| `componentType` | Material 3's name for the component and variant | schema.org names a kind of thing with a `…Type` field, like `contactType` or `serviceType`, but `ItemList` has none |
| `layout` | On the `ItemList`: the layout that places the entries, like `Feed` | schema.org has no field for how a list is laid out |
| `columns` | On the `ItemList`: how many entries sit in a row on Material 3's column grid | schema.org has no field for how a list is laid out |
| `breakpoints` | On the `ItemList`: the changes from a Material 3 breakpoint upward | schema.org has no field for screen sizes |
| `containerColor` | On a `ListItem`: the background's Material 3 color role, like `tertiary-container` | schema.org's `color` is a product's own color, not a background |
| `iconColor` | On a `ListItem`: the icon's Material 3 color role, like `tertiary` | schema.org's `color` is a product's own color |
| `divider` | On a `ListItem`: a line above the entry's buttons | schema.org has no field for how an entry looks |
| `icon` | On a `ListItem`: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `rocket_launch` | schema.org has no field for an icon |
| `video` on any `item` | The path to a video | schema.org has `video` only on creative works like `BlogPosting`, not on `Thing` or `Product` |

## Read more

- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org
- [Data](../develop/data.md), for how content is stored in files and folders
- [Collections](../develop/collections.md), for each block and the components that show it
- [Decisions](decisions.md), for the sources Morpheme follows
- [Components](https://m3.material.io/components) in Material 3, the components and variants that `componentType` names
- [Cards](https://m3.material.io/components/cards/specs), [Carousel](https://m3.material.io/components/carousel/overview), [Lists](https://m3.material.io/components/lists/overview), and [Button groups](https://m3.material.io/components/button-groups/overview) in Material 3, the variants in the component type table
- [Style guide](https://m3.material.io/foundations/content-design/style-guide) in Material 3, the writing style of this page

## Notes

- The code doesn't store this model yet. A block is stored in Markdown as `<div data-block="cards" data-props="…">` (`demo/src/content/pages/blocks-cards.md`), not as an `ItemList`
- The code stores the variant in fields like `design` on cards, not in `componentType` (`src/standard/cards/view.ts`)
- The code's card items use `title`, `text`, and `href` directly on the entry, not `name`, `description`, and `url` in an `item` (`LinkCardProps` in `src/standard/cards/view.ts`)
- The code stores status as `status`, with `draft`, `unlisted`, or `scheduled`, not `creativeWorkStatus` (`site/content.config.ts:10`)
- [Data](../develop/data.md) and [Collections](../develop/collections.md) still name the fields `view` and `variant`. A later change updates them to `componentType`
- The `componentType` values come from the docs' variant pages. Check them against the live Material 3 tabs
- Material 3 has no expandable list, data table, steps, or image grid, so `StandardExpandableList`, `SegmentedExpandableList`, `DataTable`, `Steps`, and `ImageGrid` need the owner's approval
- The table shows only five text columns from the item. The 3 December spec keeps more columns in `cells`, and schema.org has no general field for them. Where they go is open
- The parts and where they show come from the owner's approved spec, `docs/superpowers/specs/2026-12-03-shared-item-design.md` (branch `lightbox-a3-0-19-9`), with schema.org names
- Which layouts Morpheme has, and the starting choices of each, aren't decided yet. Material 3's canonical layouts are feed, list-detail, and supporting pane
- The column grid's counts come from Material 3's Grids & spacing figures, read 2026-12-11: 4 columns on a compact screen and 8 on a foldable or tablet in the alt text, and 12 in the browser figure, which has no alt text with the number
