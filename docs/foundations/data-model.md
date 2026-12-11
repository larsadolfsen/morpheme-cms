# Data model

Morpheme stores all content as schema.org data. Most blocks on a page are a list of entries.

```block
"@type": ItemList
"@id": b4m9
componentType: OutlinedCard
itemListElement:
  - "@type": ListItem
    "@id": e1a7
    position: 1
    icon: bolt
    item:
      "@type": Thing
      name: Fast
      disambiguatingDescription: Built for speed
      description: Pages are served from the edge.
      url: /speed/
  - "@type": ListItem
    "@id": e2c4
    position: 2
    item:
      "@type": Product
      name: Pro
      description: Everything in Basic, plus a custom domain.
      image:
        "@id": m3q7z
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

Every type shares `@id`, `name`, `description`, `image`, and `url`.

### Page types

A page is a `WebPage` unless the user gives it a more specific type. The user decides it in one of two places, and the CMS never guesses:

| Where | Page | `@type` |
| :--- | :--- | :--- |
| No choice | Any page, and a post's page | `WebPage` |
| Default pages | Home page | `WebPage` |
| Default pages | Blog page | `CollectionPage`, with the `Blog` as its `mainEntity` |
| Default pages | 404 page | `WebPage` |
| Default pages | Contact page | `ContactPage` |
| Default pages | About page | `AboutPage` |
| The page's "Page type" setting | A page that lists other pages, like a product overview | `CollectionPage` |
| Made by the site | Each tag page | `CollectionPage` |

- A site has one of each Default page. A type a site can have many of is set on the page itself
- A post is a `BlogPosting` on a plain `WebPage`. The `BlogPosting` names its page with `mainEntityOfPage`
- An FAQ isn't a page type. Its questions are `Question` entries in a block, on any page, and they're published as they are. A product page with questions stays a product page

### Tags and SEO words

A post or page has tags and SEO words. They're separate, and the writer fills each in on its own:

| Field | Holds | Example |
| :--- | :--- | :--- |
| `keywords` | The tags, which group posts and show on the site | `["recipes", "vegan"]` |
| `focusKeyword` | The word the SEO check looks for in the title and first paragraph | `"vegan lasagne"` |
| `relatedKeywords` | More words that link to the post from other pages | `["lasagne without cheese"]` |

`keywords` is schema.org's field for tags. `focusKeyword` and `relatedKeywords` are Morpheme's own, because they tell the editor what to do, not what the content is.

## Kinds of blocks

| Kind | Data | Changes into another block |
| :--- | :--- | :--- |
| Entries | An `ItemList` of `ListItem` entries, stored or read from a `source` | Yes, any Entries block into any other |
| Text | The page's own Markdown: headings, paragraphs, and lists | No |
| Special | A schema.org type for its one purpose, like `Blog` for the blog block | No, only its layout |
| Forms | An action, like `CommunicateAction`, with each field a `PropertyValueSpecification` | No |
| Tools | An app's settings, like the cookie banner. They have no schema.org type, because settings aren't content | No |

Only Entries change into one another. A special block has one purpose, like showing the blog's posts. It can have several layouts in `componentType`, but it never changes into another block. Forms and tools follow their own data and never change into another block either. Forms come later, through apps. Tools aren't published as JSON-LD.

## Globals

Globals are shown across the site, not in one page's blocks. Each one's data has a schema.org type in `@type`:

| Editor name | `@type` |
| :--- | :--- |
| Header | `WPHeader` |
| Menu and mobile menu | `SiteNavigationElement` |
| Footer | `WPFooter` |
| Sidebar | `WPSideBar` |
| Notice | `SpecialAnnouncement` |
| Promotions | `WebPageElement` |

- WP in `WPHeader`, `WPFooter`, and `WPSideBar` means web page, not WordPress. They're schema.org's own names
- The editor shows the plain names. Only the data uses the schema.org types
- A notice's text is in `description`, and the time it stops showing is in `expires`
- A promotion's `componentType` says how it opens: `Dialog` or `BottomSheet`. schema.org's `WPAdBlock` isn't used, because a promotion can be a booking, not an ad

## Blocks

A block is an `ItemList`, a list of data. Cards, a carousel, a list, a table, and steps are all an `ItemList`.

| Field | Value |
| :--- | :--- |
| `itemListElement` | The items, in order |
| `componentType` | The Material 3 component and variant that shows the items |
| `columnSpan` | How many grid columns each item is wide |
| `breakpoints` | Changes from a breakpoint upward |
| `url` | A path to a page with all the items |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like the steps of a process |
| `source` | Where the site reads the items from, like `/blog/`, instead of `itemListElement` |
| `numberOfItems` | How many items the site reads from the `source` |

A block stores no heading or intro. They're the page's own text, written right above the block. The site names the list for screen readers from the heading above it, with `aria-labelledby`. The blog block follows the same rule.

### Read entries

A block can read its entries from the site instead of storing them, like the three newest posts. Its `source` points to where they come from, and it has no `itemListElement`:

```json
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

- It's an Entries block like the others. It changes into any Entries component, and its items' parts show as on stored entries
- Each read item has no `ListItem` of its own, so the look is the same for all of them, set on the block
- A block has either `source` or `itemListElement`, never both
- Changing from stored to read entries is never silent. The editor asks first, and the stored entries stay in the data
- What it reads is the collection itself, like the blog's posts or an app's catalog. That's schema.org's `DataFeed`, not the block

## Entries

Every entry in a list is a `ListItem`, whatever component shows it. That holds for every block, the blocks an app adds included, so any block can change into another without losing data. An entry has two parts. The `ListItem` says how the entry looks in the list, and its `item` says what the content is.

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
| `item` | `potentialAction` | The buttons, each with a `name`, a `target`, and a `componentType` for its kind, like `FilledButton` or `OutlinedButton` |

Every component reads these same fields. A field a component doesn't know is kept and published, and isn't shown.

### References

An entry about a page or post points to it instead of copying it. Its `item` holds only the page's `@id`:

```json
{ "@type": "ListItem", "@id": "e7k2", "item": { "@id": "p8x2k" }, "containerColor": "tertiary-container" }
```

- The site reads the `name`, `description`, featured `image`, and `url` from the page's summary in the index, so the entry always shows the page as it is now
- The `ListItem` keeps its own look, like `containerColor` and `icon`
- An entry that isn't about a page, like "Free delivery", keeps its own `name` and `description`
- When the page is deleted, the site leaves the entry out, and the site check reports it

## IDs

Everything in the database has an `@id`: each page, post, block, global, and media file, and each entry inside a block. The editor gives it when the thing is created, and it never changes.

| Field | Holds | Changes |
| :--- | :--- | :--- |
| `@id` | A short ID from the editor, like `p8x2k` | Never |
| `url` | The address, like `/blog/vegan-lasagne/` | When the writer renames the page |

- References point to the `@id`, so renaming or moving a page never breaks them
- An entry keeps its `@id` when it moves, changes type, or its block changes component. Two writers' changes to the same block find the right entry by it, and history shows what changed in each one
- The published JSON-LD turns each `@id` into the page's full address, so search engines never see the short ID
- When a `url` changes, the old address redirects to the new one

## Index

Each collection, like the blog, has an index: one summary per entry, kept in the database next to the entry. Cards, lists, feeds, and references read the index, never the whole entries.

A summary holds everything a card shows, plus what lists sort and filter by:

```json
{
  "@type": "BlogPosting",
  "@id": "p8x2k",
  "url": "/blog/vegan-lasagne/",
  "name": "Vegan lasagne",
  "description": "A lasagne without cheese",
  "image": { "@type": "ImageObject", "contentUrl": "/media/lasagne.jpg", "description": "A slice of vegan lasagne" },
  "datePublished": "2026-12-01",
  "keywords": ["recipes", "vegan"],
  "creativeWorkStatus": "Published"
}
```

- The editor writes the summary on every save, from the entry. Nobody edits it by hand
- `image` is the featured image the writer chose, or the first image in the entry's image blocks that isn't marked `decorative`
- `keywords` and `creativeWorkStatus` aren't shown on cards. They let a list find the newest posts with a tag, without drafts, without opening each post
- The text, SEO fields, and everything else stay in the entry itself

## Where each part shows

`-` means the component keeps the part and doesn't show it, so it shows again when you change back.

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

```json
"additionalProperty": [{ "@type": "PropertyValue", "name": "Storage", "value": "100 GB" }]
```

`additionalProperty` is only for values the CMS has no field for. A value that has a field, like `startDate` on an `Event` or the price in `offers`, is stored in that field.

Every table is a data table block. A table the writer pastes or types, or one from an import, becomes one automatically: each row is an entry, the first column its `name`, and every other column an `additionalProperty` with the column's header as its `name`. Blocks are edited inline, so the writer edits it like any table.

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
| `ImageObject` | An image | `contentUrl`, `caption` |
| `VideoObject` | A video | `contentUrl`, `caption` |

A type that comes later, like `Course` or `Recipe`, needs no change to the list or the components.

The type says what the content is, not how it looks. A list of questions stays a list of `Question` items when you show it as cards.

## Images and videos

An image or a video is a block of its own, an `ItemList` like every other block. Each image is an entry whose `item` is an `ImageObject`, and each video an entry whose `item` is a `VideoObject`:

```block
"@type": ItemList
componentType: FilledCard
itemListElement:
  - "@type": ListItem
    position: 1
    item:
      "@type": ImageObject
      "@id": m3q7z
      caption: A morning at the old harbor.
```

- One image is a list of one. More images in the same block make a grid of photos, and changing `componentType` makes them a carousel
- The page's text holds only words: headings, paragraphs, and lists. Images, videos, and tables are blocks

### Every image is an ImageObject

An image is always an `ImageObject`. Each image file has one media record, and every use of the image points to it by `@id`:

| In the media record | In each use |
| :--- | :--- |
| `contentUrl`, the file | `@id`, which record it uses |
| `width` and `height` in pixels, read from the file on upload | `focalPoint`, only in image blocks and on the featured image |
| `description`, the default alt text, and `decorative` | `description` and `decorative`, only when this use needs different ones |

```json
"image": { "@id": "m3q7z", "focalPoint": [0.5, 0.2] }
```

- The same image can be cropped differently and described differently in each place it's used, because alt text describes an image's purpose where it is
- Changing the file or the default alt text in the media library changes every use that doesn't have its own
- The index and the published JSON-LD hold the full `ImageObject`, filled in from the record and the use

The `description` is the alt text. Whether an image is decorative is a setting of its own, `decorative`:

| `decorative` | `description` | The site draws |
| :--- | :--- | :--- |
| `true` | Ignored | `alt=""`, which screen readers skip |
| Not set | Has text | `alt="A slice of vegan lasagne"` |
| Not set | Missing or empty | `alt=""`, and the site check reports it |

Like the alt text, `decorative` has a default in the media record, which a use can change.

`width` and `height` give the browser the image's shape before it loads, so the page doesn't jump. The site works out the sizes it serves from the block's `columnSpan` and `breakpoints`, and writes them as the image's `srcset` and `sizes`. Nothing about those sizes is stored, so they follow when the block changes.

When an image block or a template shows an image in a fixed shape, the site crops it around the use's `focalPoint`: a position from the left and from the top, each between 0 and 1. The writer sets it by clicking on the image in the editor. Without one, and in small images like avatars and list thumbnails, the site crops around the center.

### Every video is a VideoObject

A video is always a `VideoObject`:

| Field | Holds |
| :--- | :--- |
| `contentUrl` | The video file |
| `name` | What the video is. Screen readers read it |
| `description` | A short summary |
| `thumbnailUrl` | The image shown before the video plays |
| `caption` | The captions file, a `MediaObject` with `encodingFormat` `text/vtt` |
| `transcript` | The spoken text |

Captions aren't required. A writer can publish a video without them.

### Featured image

A page or post has one featured image, in its own `image`. It represents the page on cards and in search results. Whether it also shows on the page itself is part of the design: the theme's template for posts or pages draws it or leaves it out. Other images are in image blocks.

The writer decides whether to use the same image again on the page, in an image block. The site never hides an image because it's already shown.

- When the writer chooses an image, `image` holds it
- When the writer hasn't, the featured image is always the first image in the page's image blocks that isn't marked `decorative`: on cards, in the template, in the share image's fallback, and in the JSON-LD. `image` is left out of the stored page, and the editor works out that image on every save and puts it in the [index](#index), so it follows the content
- A page with no images has no featured image

### Share image

The image social media shows when a page is shared is its `shareImage`, a use of a media record like any other image. Each image falls back to the next one:

1. `shareImage`, when the writer chose one
2. The featured image in `image`
3. The first image in the page's image blocks that isn't marked `decorative`

`shareImage` is used only for the page's `og:image` tag and is left out of the JSON-LD.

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

## Grid

Most components place their entries on Material 3's column grid, which has 4 columns at compact, 8 at medium, and 12 at expanded and wider. `columnSpan` is how many grid columns each entry is wide, so the number of entries in a row follows from it:

| `columnSpan` | Compact (4) | Medium (8) | Expanded and wider (12) |
| :--- | :--- | :--- | :--- |
| 4 | 1 per row | 2 per row | 3 per row |
| 2 | 2 per row | 4 per row | 6 per row, like a grid of photos |

- Without `columnSpan`, the component's default applies. A card is 4 columns wide, and a list row the full width. Cards that show only an image, 2 columns wide, make a grid of photos. Each component page gives its default
- An entry is never wider than the grid. At compact, an entry 6 columns wide fills the 4 columns
- One entry per row, at full width, is a vertical list
- A carousel, a data table, and steps don't use `columnSpan`. Steps will, after a redesign. A carousel scrolls its entries in one row, and a data table and steps keep their own structure. They keep the value, so it comes back when you change back
- In the editor, a writer chooses how many entries sit in a row, and the CMS stores the width that gives it

## Breakpoints

Compact comes first. The block's `componentType` and `columnSpan` are what a compact window shows, and `breakpoints` holds only changes. A change starts at its breakpoint and holds for every larger one, until a later change replaces it:

```block
"@type": ItemList
componentType: StandardList
breakpoints:
  medium:
    componentType: FilledCard
    columnSpan: 4
  expanded:
    componentType: DataTable
```

Compact shows a list, medium shows filled cards two to a row, and expanded, large, and extra-large show a data table. The data never changes, because every component reads the same entries.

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

- Data is never removed when a type changes. Changing a block's `componentType` or an `item`'s `@type` keeps every field, and a field the new type doesn't show comes back when you switch back. An `item` that stops being a `Product` keeps its `offers`
- When a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- A variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page

## Values

- Values are plain. A name is a string, a date is an ISO 8601 date, and a price is a number
- An address is a path, like `/pricing/`
- A reference is an object with only the `@id` of what it points to, like `"author": { "@id": "u5n2" }` for a person or `"image": { "@id": "m3q7z" }` for an image
- `creativeWorkStatus` is `Draft` or `Published`

### Status

| State | Stored as |
| :--- | :--- |
| Draft | `creativeWorkStatus: Draft`. Not on the site |
| Published | `creativeWorkStatus: Published`, with `datePublished` now or in the past |
| Scheduled | `creativeWorkStatus: Published`, with `datePublished` in the future. The site shows it from that moment |
| Unlisted | Published, with `unlisted: true`. Open at its address, but left out of lists, the sitemap, and the blog |

## Published data

The site writes schema.org JSON-LD for each page from the stored data:

- Paths become full addresses, and each `@id` becomes the full address of what it names
- A reference becomes the full object, so `"author": { "@id": "u5n2" }` becomes a `Person`, and an image reference a full `ImageObject`
- `componentType`, `columnSpan`, `breakpoints`, `icon`, `containerColor`, `iconColor`, and `divider` are left out, because they say how a block looks, not what the content is
- `source` is left out. The entries the site read from it are written as `itemListElement`
- `unlisted` is left out. An unlisted page's JSON-LD is still published on the page itself
- `shareImage` is left out. It's only for the `og:image` tag
- `decorative` is left out. The image is still published, without a description
- `focalPoint` is left out, because it says how an image is cropped, not what it shows
- `focusKeyword` and `relatedKeywords` are left out, so search engines never mistake them for the tags in `keywords`
- A field the `item`'s `@type` doesn't take in schema.org, like `offers` on a `Thing`, is left out too. It stays stored
- An Entries block whose items are all plain `Thing`s without a `url`, like a size chart, is left out. It says nothing a search engine can use

## Deviations from schema.org

schema.org describes what content is, not how it looks or how the editor treats it. Morpheme adds fourteen fields of its own for that, named in schema.org's style, and uses `video` on more types than schema.org does. None of them is published:

| Field | Value | Why |
| :--- | :--- | :--- |
| `componentType` | Material 3's name for the component and variant | schema.org names a kind of thing with a `…Type` field, like `contactType` or `serviceType`, but `ItemList` has none |
| `columnSpan` | On the `ItemList`: how many of Material 3's grid columns each entry is wide | schema.org has no field for how a list is laid out |
| `breakpoints` | On the `ItemList`: the changes from a Material 3 breakpoint upward | schema.org has no field for screen sizes |
| `source` | On the `ItemList`: where the site reads the entries from, like `/blog/` | schema.org has no field for filling a list from a collection |
| `unlisted` | On a page or post: open at its address, but left out of lists and the sitemap | schema.org has no field for hiding a page from lists |
| `shareImage` | On a page or post: the image social media shows | schema.org lists all of a page's images in `image`, without saying which one is for sharing |
| `decorative` | On an image's record or use: the image only decorates, so its alt text is empty | schema.org has no field for it |
| `focalPoint` | On an image's use: the point the site crops around, like `[0.5, 0.2]` | schema.org has no field for cropping |
| `focusKeyword` | On a page or post: the word the SEO check looks for | It's an instruction to the editor, not a fact about the content |
| `relatedKeywords` | On a page or post: more words that link to it from other pages | It's an instruction to the editor, not a fact about the content |
| `containerColor` | On a `ListItem`: the background's Material 3 color role, like `tertiary-container` | schema.org's `color` is a product's own color, not a background |
| `iconColor` | On a `ListItem`: the icon's Material 3 color role, like `tertiary` | schema.org's `color` is a product's own color |
| `divider` | On a `ListItem`: a line above the entry's buttons | schema.org has no field for how an entry looks |
| `icon` | On a `ListItem`: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `rocket_launch` | schema.org has no field for an icon |
| `video` on any `item` | A `VideoObject` | schema.org has `video` only on creative works like `BlogPosting`, not on `Thing` or `Product` |

## Read more

- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org
- [Collections](../develop/collections.md), for each block and the components that show it
- [Decisions](decisions.md), for the sources Morpheme follows
- [Components](https://m3.material.io/components) in Material 3, the components and variants that `componentType` names
- [Cards](https://m3.material.io/components/cards/specs), [Carousel](https://m3.material.io/components/carousel/overview), [Lists](https://m3.material.io/components/lists/overview), and [Button groups](https://m3.material.io/components/button-groups/overview) in Material 3, the variants in the component type table
- [Style guide](https://m3.material.io/foundations/content-design/style-guide) in Material 3, the writing style of this page

## Notes

- The code doesn't store this model yet. A block is stored in Markdown as `<div data-block="cards" data-props="…">` (`demo/src/content/pages/blocks-cards.md`), not as an `ItemList`
- The code stores the variant in fields like `design` on cards, not in `componentType` (`src/standard/cards/view.ts`)
- The code's card items use `title`, `text`, and `href` directly on the entry, not `name`, `description`, and `url` in an `item` (`LinkCardProps` in `src/standard/cards/view.ts`)
- The code stores status as `status`, with `draft`, `unlisted`, or `scheduled`, and the time in `publishAt` (`site/content.config.ts:10`), not as `creativeWorkStatus`, `datePublished`, and `unlisted`
- [Data](../develop/data.md) and [Collections](../develop/collections.md) still name the fields `view` and `variant`. A later change updates them to `componentType`
- The `componentType` values come from the docs' variant pages. Check them against the live Material 3 tabs
- Material 3 has no expandable list, so `StandardExpandableList` and `SegmentedExpandableList` need the owner's approval. The owner approved `DataTable` and `Steps` on 2026-12-11
- The 3 December spec numbered the table's columns 1 to 5 and kept more in `cells`. Columns now follow the fields the entries have, and extra values are `additionalProperty`
- schema.org lists `additionalProperty` on some types, like `Product` and `Place`. Check which, and whether it's a deviation on the others
- The parts and where they show come from the owner's approved spec, `docs/superpowers/specs/2026-12-03-shared-item-design.md` (branch `lightbox-a3-0-19-9`), with schema.org names
- The grid's column counts come from Material 3's Grids & spacing figures, read 2026-12-11: 4 columns on a compact screen and 8 on a foldable or tablet in the alt text, and 12 in the browser figure, which has no alt text with the number
- The code doesn't use the globals' types yet. It stores the sidebar in the site's config (`config.side`, `src/SideColumn.tsx`), the notice as a block (`src/standard/notice/`), and promotions as `popups/` under Content
- The code stores tags as `categories`, and the SEO words as `keyword` and comma-separated `keywords` (`site/content.config.ts`)
- The code stores a post's featured image as a path in `image`, with its alt text in `imageAlt` and the setting in `imageDecorative` (`site/content.config.ts`), not as an `ImageObject` with `description` and `decorative`
- Whether the site check warns about a video without captions is open
- A post draws no blocks today (`blocks={false}` in `theme/layouts/PostLayout.astro`), and Block settings turns blocks off for the whole site, not per content type
- The post layout skips the featured image when the text already has it (`heroImage` in `theme/layouts/PostLayout.astro:35`). The rule above replaces that
- The code copies a card's title, text, and link into the block. It has no references
- The code has no index. The Posts block reads every post through Astro's content collection (`src/standard/posts/load.ts`)
- Open: whether the media record holds credit for an image, with schema.org's `creator`, `creditText`, `copyrightNotice`, and `license`
- [Data](../develop/data.md) still describes content as files in git. Storage is now one database per site, as the [decisions](decisions.md) say
- Later, not now: a content type, like an app's products, will define its extra properties once, each with a name and a type, the way Shopify defines metafields. Entries will store only the values, as `PropertyValue` with a `propertyID` that names the definition. Variants, like a size with its own price and stock, will be schema.org's `ProductGroup` with `hasVariant`, in a products app. Nothing in this model may block that
- Later, not now: a content type can have subtypes, like a product that's a computer, which inherit its properties and add their own. Products will use Shopify's open Standard Product Taxonomy for their categories and each category's properties, with the category in schema.org's `category` and each property's `propertyID` taken from the taxonomy. Read the taxonomy's own source before building it
- Default pages has no About row yet
- The code works out the page type by itself: `AboutPage` and `ContactPage` from the page's address, and `FAQPage` with its questions as `mainEntity` when the page has questions (`site/schema.ts:126-143`). The table above replaces that
