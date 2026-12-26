# Pages and posts

A page is a `WebPage` and a post is a `BlogPosting`, and their fields use schema.org's names

A post's fields, as JSON in the `data` column of its row. Its Markdown is in `text`, as [Page text](page-text-and-blocks.md#page-text) describes:

```json
{
  "@type": "BlogPosting",
  "@id": "p8x2k",
  "url": "/blog/vegan-lasagne/",
  "name": "Vegan lasagne",
  "description": "A lasagne without cheese",
  "datePublished": "2026-12-01",
  "author": { "@id": "u5n2" },
  "keywords": ["recipes", "vegan"],
  "focusKeyword": "vegan lasagne",
  "relatedKeywords": ["lasagne without cheese"],
  "creativeWorkStatus": "Published",
  "text": "Layer the sauce, the pasta, and the vegetables.\n\n::block{#b2v6}"
}
```

## Pages and posts

Pages are built in. Posts come from the preinstalled [Blog](../apps/preinstalled/blog.md) app. Each has a schema.org type, and its fields use that type's names.

| Content | Type | Fields it adds | From |
| :--- | :--- | :--- | :--- |
| Page | `WebPage` | | The CMS |
| Post | `BlogPosting` | `datePublished`, `author` | The Blog app |

Every type shares `@id`, `name`, `description`, `image`, `url`, and `text`.

### More content types

Everything else with fields of its own, like recipes, events, or products, is a content type from an app. A content type is all the items of one schema.org type, from Morpheme's catalog of definitions.

Its items can have pages at their own address, like `/recipes/vegan-lasagne/`. The CMS itself has no products. See [Content types from apps](../apps/content-types.md).

### Collections, categories, and tags

You can group the items of a content type in three ways, each its own thing:

| Group | What it is | Stored | Example |
| :--- | :--- | :--- | :--- |
| Collection | A group with its own page, chosen by hand or by a filter. An item can be in many | A `CollectionPage` row | Gifts under 20 euros, Vegan recipes |
| Category | The item's one place in a fixed tree | `category` on types schema.org lists it on, like `Product` and `Service`, and `recipeCategory` on `Recipe`. A post has none. Every filter can use it | Kitchen › Mugs |
| Tag | A loose word on the item. It has no page. Every filter can use it | `keywords` on the item | vegan, summer |

- **By hand:** the collection's `mainEntity` is an `ItemList` whose entries [refer to](entries-and-item-types.md#references) its items
- **By a filter:** the collection's `ItemList` has `entryMode` set to `dynamic`, a `source`, and a `filter`. The `source` is the content type's address, like `/shop/`
- **The main collection:** a content type with a `path` has one collection page with all its items, like the blog page for posts

A `filter` has a `match`, which is `all` or `any`, and `rules`. Each rule has a `field`, a `comparison`, and a `value`:

```json
{ "field": "offers.price", "comparison": "lessThan", "value": 20 }
```

A `comparison` is `equals`, `lessThan`, `greaterThan`, or `contains`, which finds a value in a list like `keywords`.

### Layouts

Every page is editable, including the pages that show one item. A layout is a page you build from blocks in the editor, like any page, and every page of its kind uses it. For blocks you reuse inside pages, see [Templates](../develop/templates.md).

| Content type | Item layout | Collection page |
| :--- | :--- | :--- |
| Posts, from the Blog app | Post | Blog page at `/blog/` |
| Products, from an app | Product | Shop page and its collections |
| Recipes, from an app | Recipe | Recipes page |

#### Where layouts come from

- **Built in:** the page layout. Posts, from the Blog app, follow the same rules as every other content type
- **From an app's content type:** a content type with a `path` adds an item layout and a collection page. Every collection of the type uses that collection page
- **From an app:** a page the app needs once, like a cart or a checkout, is a layout too, and you edit it the same way

#### How a layout works

- **Stored:** a layout is a row like any page, a `WebPage` with `layoutFor` naming what it shows, like `Product` or `CollectionPage`
- **No address of its own:** a layout has no `url`, isn't in the sitemap, and has no JSON-LD. A visitor only sees the pages that use it, and each publishes its own type, like `Product`
- **Drafts and publishing:** a layout has a draft and a published version, like a page. Publishing it changes every page that uses it at once
- **Preview:** the editor shows a layout with one of its items filled in, so you see a real page while you edit
- **Several for one type:** a type can have more than one layout, like one for clothing with a size chart and one for gift cards. One of them is the default
- **Each item picks one:** an item's `layout` refers to its layout by `@id`. An item without one uses the default
- **An archived layout:** its items keep their `layout`, and show the default until it's restored. The archive dialog lists the items that use it. See [Archive and delete](archive-and-delete.md)

#### What a layout shows

- **Header:** a layout, a page, or an item with a page can pick its own [header](../components/app-bar/data.md#which-header-a-page-shows) with `header`
- **Item fields:** blocks on an item layout show that item's own fields, like a product's image and price. The item's own text, in `text`, shows where the layout places it
- **Supporting pane:** a layout with `supportingPane: true` can show the [supporting pane](../components/side-sheet/overview.md). Without it, the supporting pane isn't shown on its pages, and the editor doesn't offer it there
- **Which blocks:** the editor offers only the blocks that may go on the layout you edit. See [Where a block may go](../develop/blocks.md#where-a-block-may-go)

### Breadcrumbs

A `BreadcrumbList` block shows where a page sits in the site, like **Home › Recipes › Pancakes**. It stores no entries, because the site builds them from the page's address and its parents' names: the home page, each collection page above it, and the page itself. On a page with no parent, the block doesn't show.

```json
{ "@type": "BreadcrumbList", "@id": "c4d7" }
```

- **Shown as:** an ordered list of text buttons with a chevron icon between them, in a `nav` with `aria-label="Breadcrumb"`. The last entry is the page itself, plain text with `aria-current="page"`
- **Compact:** only the parent, with a back arrow, like **‹ Recipes**
- **Same data as the JSON-LD:** the site writes the same entries as the page's `BreadcrumbList` in its JSON-LD. See [Data](overview.md#json-ld)
- **Where:** on a new site, item layouts and collection pages have it under the header. A writer can add it to any layout, and it needs no settings
- **Always dynamic:** the site builds breadcrumbs from the page's address, so their Dynamic setting is on and can't be changed

### Table of contents

A table of contents lists the `h2` and `h3` headings of the page it's on, and links each entry to its heading. It's a list block with `source` set to `page:headings`. See [Sources that read the page](../develop/blocks.md#sources-that-read-the-page-or-the-site).

```json
{ "@type": "ItemList", "@id": "t6w2", "componentType": "StandardList", "entryMode": "dynamic", "source": "page:headings" }
```

- **In the supporting pane:** the supporting pane is stored once, so one block there gives every page its own table of contents. It stays beside the text while the page scrolls. The entry for the heading in view has `aria-current="location"`
- **On compact:** the supporting pane comes after the text, so the table does too. A layout can also place it before the text
- **No headings:** a page with fewer than three headings shows nothing, not even the block's own heading
- **Anchors:** each heading's `id` is its text in lowercase with dashes. The site keeps the `id` when the heading is reworded, so a shared link keeps working

### Page types

A page is a `WebPage` unless you give it a more specific type. You choose it in one of two places, and the CMS never guesses:

| Where | Page | `@type` |
| :--- | :--- | :--- |
| No choice | Any page, and a post's page | `WebPage` |
| Default pages | Home page | `WebPage` |
| The Blog app | Blog page | `CollectionPage`, with the `Blog` as its `mainEntity` |
| Default pages | 404 page | `WebPage` |
| Default pages | Contact page | `ContactPage` |
| Default pages | About page | `AboutPage` |
| The page's "Page type" setting | A page that lists other pages, like all recipes | `CollectionPage` |

- **Default pages:** a site has one of each. When a site can have many of a type, you set the type on the page itself
- **Posts:** a post is a `BlogPosting` on a plain `WebPage`, and the `BlogPosting` names its page with `mainEntityOfPage`
- **FAQs:** an FAQ isn't a page type. Its questions are `Question` entries in a block, on any page, and they're published that way. A recipe's page with questions stays a recipe

### Tags and SEO words

A post or page has tags and SEO words. They're separate, and the writer fills in each on its own:

| Field | Holds | Example |
| :--- | :--- | :--- |
| `keywords` | The tags, which filter lists and can make collections | `["recipes", "vegan"]` |
| `focusKeyword` | The word the SEO check looks for in the title and first paragraph | `"vegan lasagne"` |
| `relatedKeywords` | More words that link to the post from other pages | `["lasagne without cheese"]` |

`keywords` is schema.org's field for tags. `focusKeyword` and `relatedKeywords` are Morpheme's own, because they tell the editor what to do rather than say what the content is.

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
