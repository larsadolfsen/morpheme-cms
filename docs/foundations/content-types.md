# Content types

Each page, post, product, global, and entry's `item` has a schema.org type, and its fields use that type's names.

A post's fields, as JSON in the `data` column of its row, with its text left out:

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
  "creativeWorkStatus": "Published"
}
```

## Pages, posts, and products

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

## Globals

Globals are shown across the site, not in one page's blocks. Each one's data has a schema.org type in `@type`:

| Editor name | `@type` | Shown by |
| :--- | :--- | :--- |
| Header | `WPHeader` | [App bar](../components/app-bar/overview.md) |
| Menu | `SiteNavigationElement` | [App bar](../components/app-bar/overview.md), [Navigation drawer](../components/navigation-drawer/overview.md), and [Menu](../components/menu/overview.md) |
| Mobile menu | `SiteNavigationElement` | [Tabs](../components/tabs/overview.md) |
| Footer | `WPFooter` | [Footer](../components/footer/overview.md) |
| Sidebar | `WPSideBar` | [Side sheet](../components/side-sheet/overview.md) |
| Notice | `SpecialAnnouncement` | [Banner](../components/banner/overview.md) |
| Promotions | `WebPageElement` | [Dialog](../components/dialog/overview.md) or [Bottom sheet](../components/bottom-sheet/overview.md) |

- WP in `WPHeader`, `WPFooter`, and `WPSideBar` means web page, not WordPress. They're schema.org's own names
- The editor shows the plain names. Only the data uses the schema.org types
- A notice's text is in `description`, and the time it stops showing is in `expires`
- A promotion's `componentType` says how it opens: `Dialog` or `BottomSheet`. schema.org's `WPAdBlock` isn't used, because a promotion can be a booking, not an ad
- Each component page has the global's fields, its stored JSON, and the markup the site writes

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

## Notes

- The code doesn't use the globals' types yet. It stores the sidebar in the site's config (`config.side`, `src/SideColumn.tsx`), the notice as a block (`src/standard/notice/`), and promotions as `popups/` under Content
- The code stores tags as `categories`, and the SEO words as `keyword` and comma-separated `keywords` (`site/content.config.ts`)
- A post draws no blocks today (`blocks={false}` in `theme/layouts/PostLayout.astro`), and Block settings turns blocks off for the whole site, not per content type
- Later, not now: a content type, like an app's products, will define its extra properties once, each with a name and a type, the way Shopify defines metafields. Entries will store only the values, as `PropertyValue` with a `propertyID` that names the definition. Variants, like a size with its own price and stock, will be schema.org's `ProductGroup` with `hasVariant`, in a products app. Nothing in this model may block that
- Later, not now: a content type can have subtypes, like a product that's a computer, which inherit its properties and add their own. Products will use Shopify's open Standard Product Taxonomy for their categories and each category's properties, with the category in schema.org's `category` and each property's `propertyID` taken from the taxonomy. Read the taxonomy's own source before building it
- Default pages has no About row yet
- The code works out the page type by itself: `AboutPage` and `ContactPage` from the page's address, and `FAQPage` with its questions as `mainEntity` when the page has questions (`site/schema.ts:126-143`). The table above replaces that
