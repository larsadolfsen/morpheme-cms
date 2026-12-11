# Data model

Morpheme stores all content as schema.org data, and every block on a page is a list of items.

```block
"@type": ItemList
componentType: FilledCard
name: Why Morpheme
itemListElement:
  - "@type": ListItem
    position: 1
    name: Fast
    description: Pages are static and served from the edge.
    url: /speed/
  - "@type": ListItem
    position: 2
    name: Safe
    description: There's no database or plugin to attack.
    url: /security/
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
| `componentType` | The Material 3 component and variant that shows the items |
| `name` | The list's name, which screen readers announce |
| `url` | A path to a page with all the items |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like steps |

## Items

An item is a `ListItem`. Use a more specific schema.org type when the content is one:

| Type | Use it when the item is | Fields it adds |
| :--- | :--- | :--- |
| `ListItem` | Anything else | `position` |
| `Product` | Something for sale | `offers` |
| `Event` | Something that happens at a time | `startDate`, `endDate`, `location` |
| `BlogPosting` | A post | `datePublished`, `author` |
| `Review` | A quote from a customer | `author` |
| `Question` | A question, with its answer in `description` | |
| `HowToStep` | A step in a process | `position` |

Every item can have `name`, `description`, and `url`, and one media: `image`, `icon`, or `video`. `Thing` is never used directly.

The type says what the content is, not how it looks. A list of questions stays a list of `Question` items when you show it as cards.

## Media

An item has at most one media: `image`, `icon`, or `video`. The media belongs to the item, so it stays the same whichever component shows the item.

| Component | Where the item's media shows |
| :--- | :--- |
| Card | The card's media area |
| List | The leading element |
| Table | The first cell of the row |
| Carousel | The item's image or video |
| Image grid | The image |

A component without a place for a media type doesn't show it, and keeps it. Each component page lists the media it shows.

## Price

An item with a price is a `Product`, a `Service`, or an `Event`, because schema.org gives `offers` only to types like these, not to `ListItem`. The price is in `offers`:

```block
"@type": Product
name: Pro
offers:
  price: 19
  priceCurrency: EUR
```

- `price` is a number, like `19`, never text like `€19`
- `priceCurrency` is a three-letter ISO 4217 code, like `EUR`, `USD`, or `DKK`
- The site formats the price for the reader

| Component | Where the price shows |
| :--- | :--- |
| Card | Below the headline |
| List | The trailing supporting text |
| Table | A cell of its own in the row |

A component without a place for the price doesn't show it, and keeps it.

## Component type

`componentType` says which Material 3 component and variant shows a block. Its value is Material 3's name for the variant, written like a schema.org type name:

| Component | Values |
| :--- | :--- |
| Card | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| Carousel | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| List | `BaselineList`, `SegmentedList` |
| Button group | `StandardButtonGroup`, `ConnectedButtonGroup` |

- Data is never removed when a type changes. Changing a block's `componentType` or an item's `@type` keeps every field, and a field the new type doesn't show comes back when you switch back. An item that stops being a `Product` keeps its `offers`
- When a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- A variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page

## Values

- Values are plain. A name is a string, a date is an ISO 8601 date, and a price is a number
- An address is a path, like `/pricing/`
- A reference is a name or a path, never a number. `"author": "ada"` points to a person, and `"image": "/media/pro.webp"` points to an image
- `creativeWorkStatus` is `Draft` or `Published`
- An item can have a `containerColor`, the background of the component that shows it. Its value is a Material 3 color role, like `tertiary`. Only components that have a container use it, and the others keep it

## Published data

The site writes schema.org JSON-LD for each page from the stored data:

- Paths become full addresses
- A reference becomes the full object, so `"author": "ada"` becomes a `Person`
- `componentType`, `icon`, and `containerColor` are left out, because they say how a block looks, not what the content is
- A field the item's `@type` doesn't take in schema.org, like `offers` on a `ListItem`, is left out too. It stays stored

## Deviations from schema.org

schema.org has no field for how a list looks. Morpheme adds three fields of its own, named in schema.org's style, and uses `video` on more types than schema.org does:

| Field | Value | Why |
| :--- | :--- | :--- |
| `componentType` | Material 3's name for the component and variant | schema.org names a kind of thing with a `…Type` field, like `contactType` or `serviceType`, but `ItemList` has none |
| `containerColor` | A Material 3 color role, like `tertiary`, for the background of the component that shows the item | schema.org's `color` is a product's own color, not a background |
| `icon` | The name of a [Material Symbols](https://fonts.google.com/icons) icon, like `rocket_launch` | schema.org has no field for an icon |
| `video` on a `ListItem` | The path to a video | schema.org has `video` only on creative works like `BlogPosting`, not on `ListItem` |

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
- The code's card items use `title`, `text`, and `href`, not `name`, `description`, and `url` (`LinkCardProps` in `src/standard/cards/view.ts`)
- The code stores status as `status`, with `draft`, `unlisted`, or `scheduled`, not `creativeWorkStatus` (`site/content.config.ts:10`)
- [Data](../develop/data.md) and [Collections](../develop/collections.md) still name the fields `view` and `variant`. A later change updates them to `componentType`
- The `componentType` values in the table come from the docs' variant pages, except `SegmentedList`, which has no page yet. Check them against the live Material 3 tabs before the pages use them
