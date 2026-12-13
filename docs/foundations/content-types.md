# Content types

Each page, post, product, global, and entry's `item` has a schema.org type, and its fields use that type's names

A post's fields, as JSON in the `data` column of its row. Its Markdown is in `text`, as [Page text](data-model.md#page-text) describes:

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

## Pages, posts, and products

Each page, post, and product has a schema.org type. Its fields use that type's names.

| Content | Type | Fields it adds |
| :--- | :--- | :--- |
| Page | `WebPage` | |
| Post | `BlogPosting` | `datePublished`, `author` |
| Product | `Product` | `offers` |

Every type shares `@id`, `name`, `description`, `image`, `url`, and `text`.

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

### People

An author is a `Person` row, with a short `@id`. A post names its author by that `@id`, like `"author": { "@id": "u5n2" }`:

```json
{
  "@type": "Person",
  "@id": "u5n2",
  "name": "Sam Rivera",
  "description": "Writes about food and the harbor.",
  "image": { "@id": "m8k4" },
  "url": "/authors/sam-rivera/"
}
```

- A `Person` is public: the JSON-LD publishes it as the post's `author`
- **Account:** a person who can sign in has `email`, `role`, and `identifier`, the sign-in provider's user ID, on the same `Person`. Those fields are private. See [Public and private](data-model.md#public-and-private)
- A guest author is a `Person` without those fields, so they can't sign in

## Globals

Globals are shown across the site, not in one page's blocks. Each one's data has a schema.org type in `@type`:

| Editor name | `@type` | `@id` | Shown by |
| :--- | :--- | :--- | :--- |
| Header | `WPHeader` | `header` | [App bar](../components/app-bar/overview.md) |
| Menu | `SiteNavigationElement` | `menu` | [App bar](../components/app-bar/overview.md), [Navigation rail](../components/navigation-rail/overview.md), and [Menu](../components/menu/overview.md) |
| Mobile menu | `SiteNavigationElement` | `mobile-menu` | [Tabs](../components/tabs/overview.md) |
| Footer | `WPFooter` | `footer` | [Footer](../components/footer/overview.md) |
| Sidebar | `WPSideBar` | `sidebar` | [Side sheet](../components/side-sheet/overview.md) |
| Notice | `SpecialAnnouncement` | `notice` | [Banner](../components/banner/overview.md) |
| Promotions | `WebPageElement` | A short ID each, like `g6p1` | [Dialog](../components/dialog/overview.md) or [Bottom sheet](../components/bottom-sheet/overview.md) |

- **One row each:** every global is a row, like a page, so it has drafts, publishing, and history. You can prepare a new menu and publish it when it's ready
- **Fixed `@id`:** a site has one of each global, so its `@id` is its name, like `footer`, and the site finds it without a lookup. Promotions are the exception: a site can have several, so each has a short ID
- WP in `WPHeader`, `WPFooter`, and `WPSideBar` means web page, not WordPress. They're schema.org's own names
- The editor shows the plain names. Only the data uses the schema.org types
- A notice's text is in `description`, and the time it stops showing is in `expires`
- A promotion's `componentType` says how it opens: `Dialog` or `BottomSheet`. schema.org's `WPAdBlock` isn't used, because a promotion can be a booking, not an ad
- Each component page has the global's fields, its stored JSON, and the markup the site writes

### The site and the business

The site's own settings and the business behind it are a row each too:

| What | `@type` | `@id` | Holds |
| :--- | :--- | :--- | :--- |
| The site | `WebSite` | `site` | `name`, `inLanguage`, `url`, `publisher`, and the site's settings, like `theme`, `revisionsKept`, `messagesKeptDays`, and `mobileNavigation` |
| The business | `Organization`, or a more specific type like `LocalBusiness` | `organization` | `name`, `logo`, `telephone`, `email`, and `address` |

The site, as JSON in the `data` column of its row:

```json
{
  "@type": "WebSite",
  "@id": "site",
  "name": "Harbor Café",
  "inLanguage": "en",
  "url": "https://harborcafe.example",
  "publisher": { "@id": "organization" },
  "theme": "saturn"
}
```

- **The theme** is chosen in the editor, so changing it needs no code change and no new deploy. A theme's files stay in code, and only the choice is data
- **The business** is read by the footer, the header's phone button, and the JSON-LD, so its details are stored once
- `theme` and `revisionsKept` are Morpheme's own fields, and the JSON-LD leaves them out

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

## Price

A price is in the `offers` of an `item` whose type takes them, like `Product`, `Service`, or `Event`:

```json
{
  "@type": "ListItem",
  "position": 1,
  "item": {
    "@type": "Product",
    "name": "Pro",
    "offers": {
      "price": 19,
      "priceCurrency": "EUR",
      "priceSpecification": {
        "unitText": "per month"
      }
    }
  }
}
```

- `price` is a number, like `19`, never text like `€19`
- `priceCurrency` is a three-letter ISO 4217 code, like `EUR`, `USD`, or `DKK`
- `priceSpecification.unitText` is the unit, like `per month`
- The site formats the price for the reader

A component without a place for the price doesn't show it, and keeps it. A card never shows a price.

## Read more

- [Data model](data-model.md), for blocks, entries, IDs, rows, and the [fields Morpheme adds to schema.org](data-model.md#deviations-from-schemaorg), like `focusKeyword` and `relatedKeywords`
- [Media](media.md), for `ImageObject` and `VideoObject`
- [Layout](layout.md), for where each component shows the price
- [WebPage](https://schema.org/WebPage), [BlogPosting](https://schema.org/BlogPosting), [Product](https://schema.org/Product), and [Thing](https://schema.org/Thing) on schema.org

## What's missing

- Later: a content type, like an app's products, defines its extra properties once, each with a name and a type, the way Shopify defines metafields. Entries store only the values, as `PropertyValue` with a `propertyID` that names the definition.
- Later: a content type can have subtypes, like a product that's a computer, which inherit its properties and add their own. Products use Shopify's open Standard Product Taxonomy for their categories and each category's properties.

## Open questions

None.
