# Blocks

A block is one part of a page, and every list of entries, from cards to a data table, is one `ItemList` block whose `componentType` decides how it looks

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

## Each block

A block differs from a component in what it is for: a [component](layers.md#the-layers) is a part with a look, and a block is a pattern a person meets as one thing, with its data and settings. The insert menu offers each block below, and each has a page with four tabs, like a component: overview, data, code, and accessibility.

| Block | Insert menu group | Kind |
| :--- | :--- | :--- |
| [Cards](blocks/cards/overview.md) | Cards | Entries |
| [Carousel](blocks/carousel/overview.md) | Cards | Entries |
| [List](blocks/list/overview.md) | Lists | Entries |
| [Expandable list](blocks/expandable-list/overview.md) | Lists | Entries |
| [Steps](blocks/steps/overview.md) | Lists | Entries |
| [Buttons](blocks/buttons/overview.md) | Buttons | Entries |
| [Tabs](blocks/tabs/overview.md) | Buttons | Entries |
| [Table](blocks/table/overview.md) | Content | Entries |
| [Media](blocks/media/overview.md) | Media | Entries |
| [Blog posts](blocks/blog-posts/overview.md) | Content | Special |
| [Cookie list](blocks/cookie-list/overview.md) | Content | Tools |
| [HTML code](blocks/html/overview.md) | Developer | Special |

## How a block is structured

Each block Morpheme ships is two folders with fixed file names, so you know where each job is without opening a file. `<block>` is the block's folder name.

| File | Job |
| :--- | :--- |
| `src/standard/<block>/index.tsx` | Holds the settings |
| `src/standard/<block>/load.ts` | Gets the data |
| `src/standard/<block>/view.ts` | Prepares the data for drawing |
| `theme/blocks/<block>/View.tsx` | Draws the block |
| `theme/blocks/<block>/script.ts` | Runs in the browser |
| `theme/blocks/<block>/<Variant>.tsx` | Draws a variant or layout that has its own markup |
| `shared.ts`, `logic.mjs`, and `logic.test.mjs` in either folder | Hold the types and values both sides read, the block's own logic, and its tests |

- **Only the jobs it does:** a block has a file only for a job it has. A block with nothing to run in the browser has no `script.ts`
- **Variants:** a variant that only changes styling gets no file
- **No other names:** the build fails on any other file name in a block's folder
- **Public files:** apps import `buttons/fields.ts` and `list/leading.ts` from `src/standard/`, so they keep those names

## Kinds of blocks

| Kind | Data | Changes into another block |
| :--- | :--- | :--- |
| Entries | An `ItemList` of `ListItem` entries, stored or read from a `source`. A media block holds images, videos, and other files as entries, and the insert menu offers it as **Media** | Yes, any Entries block into any other |
| Text | The page's own Markdown in `text`: headings, paragraphs, lists, and simple tables. See [Page text](data-model.md#page-text) | No |
| Special | A schema.org type for its one purpose, like `Blog` for the blog block | No, only its layout |
| Forms | An action, like `CommunicateAction`, with each field a `PropertyValueSpecification` | No |
| Tools | An app's settings, like the cookie banner. They have no schema.org type, because settings aren't content | No |

Only Entries blocks change into one another:

- **Special:** a special block has one purpose, like showing the blog's posts. It can have several layouts in `componentType`, but it never changes into another block
- **Forms and tools:** they follow their own data and never change into another block either. A form is Morpheme's own [Form](../components/form/overview.md) block. Tools aren't published as JSON-LD

## An entries block

| Field | Value |
| :--- | :--- |
| `itemListElement` | The entries, in order |
| `componentType` | The component and variant that shows the entries, like `FilledCard`. See [Components](#components) |
| `columnSpan` | How many grid columns each entry is wide |
| `breakpoints` | Changes from `medium` (8 columns) or `large` (12 columns) upward, like another `componentType` in a wider block. A block counts the grid columns it covers, not the window's width. See [Window and columns](../foundations/layout/breakpoints/overview.md#window-and-columns) |
| `url` | A path to a page with all the entries |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like the steps of a process |
| `entryMode` | Which entries the block reads: `static`, its own `itemListElement`, or `dynamic`, the `source`. Without it, `static`. See [Make a block dynamic](#make-a-block-dynamic) |
| `source` | Where the site reads the entries from, like `/blog/`, when `entryMode` is `dynamic` |
| `numberOfItems` | How many entries the site reads from the `source` |

A block stores no heading or intro of its own. You write them as the page's own text, right above the block, and the site names the list for screen readers from that heading with `aria-labelledby`.

## Entries

Every entry is a `ListItem` with two parts: the `ListItem` says how the entry looks in the list, and its `item` says what the content is.

| Part | Fields |
| :--- | :--- |
| `ListItem` | `position`, `icon`, `containerColor`, `iconColor`, `divider` |
| `item` | `@type`, `name`, `disambiguatingDescription`, `description`, `url`, `image`, `video`, `offers`, `potentialAction` |

- **Image:** a reference to its media record, like `{ "@id": "m3q7z" }`. The record holds the file, and its alt text in `description`. Whether an image only decorates is its `decorative` setting, never an empty `description`
- **Page or post:** an entry about one holds only the page's `@id` in its `item`, so it always shows the page as it is now
- **Type:** `item` has the most specific schema.org type the content is, like `Product`, `Event`, `Question`, or `HowToStep`, and `Thing` when there's none. The type says what the content is, never how it looks

Every component reads these same fields. The [data model](data-model.md#entries) describes each one and where each component shows it.

## Components

`componentType` is the component's name for the variant, written like a schema.org type name.

| Component | `componentType` |
| :--- | :--- |
| [Card](../components/card/overview.md) | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| [Carousel](../components/carousel/overview.md) | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| [List](../components/list/overview.md) | `StandardList`, `SegmentedList` |
| [Button group](../components/button-group/overview.md), or one [button](../components/button/overview.md) or [icon button](../components/icon-button/overview.md) | `StandardButtonGroup`, `ConnectedButtonGroup`, or with one entry the entry's own, like `FilledButton` or `StandardIconButton` |
| [Expandable list](../components/expandable-list/overview.md) | `StandardExpandableList`, `SegmentedExpandableList` |
| [Data table](../components/table/overview.md) | `DataTable` |
| [Navigation rail](../components/navigation-rail/collapsed.md#as-a-block) | `NavigationRail` |
| [Navigation sidebar](../components/navigation-rail/expanded.md#as-a-block) | `NavigationSidebar` |
| [Steps](../components/steps/overview.md) | `Steps` |

- **Insert menu:** the editor offers each component as its own choice
- **Switching:** changing `componentType` keeps every field of every entry. A field the new component doesn't show comes back when you switch back
- **Media:** the insert menu offers one [Media](blocks/media/overview.md) block for images, videos, and other files. How several show is a layout of the block, like cards on the grid with `columnSpan`, or a carousel. See [Media in a card](../components/card/data.md#media-in-a-card)
- **Unnamed variant:** when a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- **Own component in code:** a variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page
- **Images:** images are entries too. Cards that show only an image go in the layout grid with `columnSpan`, and changing `componentType` makes them a carousel

## Where each part shows

Each component shows the parts of an entry in its own places. A `-` means the component keeps the part but doesn't show it, so it shows again when you change back.

| Component | Icon | Image or video | Avatar | `name` | `disambiguatingDescription` | `description` | Price | Unit | `url` | Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading media | Leading avatar | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu |
| Expandable list | Leading icon | Leading media | Leading avatar | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part |
| Card | Media | Media | Thumbnail, or full media | Headline | Subhead | Supporting text | Secondary line | With the price | Whole card | Action area, when the card has no `url` |
| Carousel | Media | The item | Thumbnail, or the full item | Brief text | Subhead | Supporting text | - | - | Whole item | Action area, when the item has no `url` |
| Data table | Media column | Media column | Circle in the media column | A column | A column | A column | A column | A column | On the `name` cell | Last column |

## Make a block dynamic

Dynamic isn't a block of its own. It's a setting that every block that shows shared data has, and you choose it in the block's settings. A dynamic block is filled from data, not from entries you write. The site reads the data when it renders the page, so the block is always current: the three newest posts, the products of a collection, a table of contents. Turning it on sets the block's `entryMode` to `dynamic`, so it reads its `source`, which gives its entries from a content type, like the blog's posts or an app's recipes, or from one of its [collections](content-types.md#collections-categories-and-tags). A `FilledCard` block that shows the 3 newest posts, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

A block that shows the posts tagged `vegan` instead:

```json
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": "/blog/",
  "filter": { "match": "all", "rules": [{ "field": "keywords", "comparison": "contains", "value": "vegan" }] },
  "numberOfItems": 3
}
```

- **By type:** `source` names the content type, like `/blog/`, so the block shows the entries of that type and no other
- **By tag:** a `filter` rule on `keywords` with the comparison `contains` keeps the entries that have the tag. Rules on other fields and `match: any` work the same way, because every list, collection page and dynamic block [filters alike](data.md#storage-contract)
- **One setting for every such block:** the settings of every entries block show the same three choices, **Content type**, **Tag** and **How many**, so no block has a dynamic setting of its own
- **One active:** a block stores its `itemListElement` and its `source`, `filter` and `numberOfItems` together, and `entryMode` says which it reads. Exactly one is active, so switching between Static and Dynamic loses nothing
- **Same components:** it switches to any other component, just like a block with stored entries
- **Only what it shows:** the site reads only the fields a list shows from the entries' rows, with SQL
- **A setting, not a kind:** the block keeps its `componentType` and its place, and switching to Static brings back the entries it stored. See [Never silent](data-model.md#make-a-block-dynamic)
- **Other shared data:** a block that isn't an entries block but shows shared data, like a form, has the same setting. When `entryMode` is `dynamic`, its `source` names the document it reads its fields from, and every field the document doesn't have stays as the block stores it. See [What a block reads](#what-a-block-reads)
- **Built from the page:** [breadcrumbs](content-types.md#breadcrumbs) are dynamic by nature, because the site builds them from the page's address, so their Dynamic setting is on and fixed
- **In a template:** a dynamic block in a [template](templates.md) reads from the page that shows it, so one template works on every page

### Sources that read the page or the site

A `source` that starts with `page:` reads from the page the block is on, so one block works on every page of a layout. One that starts with `site:` reads the site's own data:

| `source` | Entries |
| :--- | :--- |
| `page:headings` | The page's `h2` and `h3` headings, each a `ListItem` with its text as `name` and a link to the heading as `url`. See [Table of contents](content-types.md#table-of-contents) |
| `page:related` | The items that share a tag or collection with this page's item, never the item itself, with the most shared first and the newest first among equals |
| `site:sameAs` | The business's `sameAs` profiles, each a `ListItem` with the network's name as `name`, taken from the address, and the profile as `url`. A button group of icon buttons on this source is a row of social links, with each network's logo from an installed icon set |
| `site:media` | The images and videos of the site's media records, each a `ListItem` that refers to its file. A `filter` on `keywords` shows the files with a tag, so a Media block of every photo tagged `team` stays current. See [Media providers](data.md#media-providers) |
| `site:cookies` | Every cookie an installed app lists in its `cookies`, plus the ones a scanner added. Each is a `ListItem` with its `name`, and `additionalProperty` for who sets it, what for, how long it lasts, and its category. A data table on this source is the cookie policy's list |
| `page:comments` | The published `Comment` items whose `about` is this page's item, oldest first |

A block whose `page:` or `site:` source gives no entries shows nothing, not even its heading.

### What a block reads

A `source` is a content type's address, a `page:` or `site:` name, or one document's `@id`, like `{ "@id": "m4c9" }` for a media record or a form. Morpheme's choice: schema.org has no field for it. A source with one document gives a block with one entry, which is how a media block reads one media record. A menu is the exception: it gives one entry for each of its items:

| Block | Reads | Fields it takes from the document |
| :--- | :--- | :--- |
| Entries, including a media block | A content type, a collection, `site:media`, or one document's `@id` | Each entry's own fields, as in [Entries](#entries). A media record gives `contentUrl`, or `embedUrl` for a video on YouTube or Vimeo, `name` as the caption, `description` as the alt text, and `creditText`. See [Media](media.md) |
| Tabs, showing a menu | One [menu](content-types.md#globals), by `@id`, like `{ "@id": "menu" }` | One tab for each top-level item, with its `name`, address, and `icon` |
| Navigation rail, showing a menu | One menu, any of them, by `@id` | One destination for each top-level item, with its `name`, address, and `icon` |
| Navigation sidebar, showing a menu | One menu, any of them, by `@id` | Every item with its levels, its `name`, address, and `icon` |
| Form | One `CommunicateAction` | Its fields with their `valueOptions` and labels, and the text shown after sending |
| Blog | The blog's posts | The same as an entries block over `/blog/` |

A text block has no fields, so it has no Dynamic setting. The cookie banner keeps an app's settings, which aren't shared data. It has no Dynamic setting and never changes into another block.

## Where a block may go

Each block names the layouts it may be placed on, and a layout can require a block. A [template](templates.md) may hold only blocks that may go on the page that shows it:

| Block | May go on | Required on |
| :--- | :--- | :--- |
| Filled card, list, table, and every other entries block | Every page and layout | |
| The [Blog](../apps/blog.md) app's blog block | The blog's collection page | The blog's collection page |
| An app's "Add to cart" block | The product layout | |
| An app's checkout block | The checkout page | The checkout page |
| Buttons, Search, Tabs, navigation rail, and navigation sidebar | Every page and layout, and the [header](../components/app-bar/overview.md#component-and-blocks) | |

- **No list:** a block that names no layout may go on every page
- **Insert menu:** offers only the blocks that may go on the layout you edit
- **Header:** only the blocks that name the header may go there
- **Required:** the editor never removes a required block, so you can change everything around a checkout without breaking it
- **Templates:** the insert menu offers a template only where every block in it may go

## Read more

- [Each block](#each-block), for the page of every block the insert menu offers
- [Templates](templates.md), for blocks you save once and reuse on many pages
- [Data model](data-model.md), for every field of a block and an entry, the item types, and where each component shows each part
- [Data](data.md), for how each block is stored as a row and how a site reads it
- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org, for the types behind a block and its entries
- [Cards](https://m3.material.io/components/cards), [Carousel](https://m3.material.io/components/carousel), and [Lists](https://m3.material.io/components/lists) in Material 3, for when to use each component and its variants

## What's missing

- Which field a dynamic block sorts by. `itemListOrder` says only ascending or descending

## Open questions

- Does a dynamic block without `itemListOrder` show the newest entries first?
