# Data

Morpheme stores content as plain files with schema.org names and plain values, and writes schema.org JSON-LD from them.

```markdown
---
"@type": BlogPosting
name: Why we moved to Morpheme
url: /why-we-moved/
description: A faster site in an afternoon.
author: ada
image: /media/pro.webp
datePublished: 2026-12-01
creativeWorkStatus: Published
---

We moved our site in an afternoon.
```

This file is `src/content/posts/why-we-moved.md`, and the post is at `/why-we-moved/`.

## Names

- Every field has its schema.org name: `name`, `url`, `description`, `image`, `datePublished`, `dateModified`, `author`, `offers`.
- Values are plain. A title is a string, a date is an ISO 8601 date, a price is a number, and an address is a path.
- The types come from Google's `schema-dts`. Code imports them as types only, so nothing reaches the browser.
- Morpheme has three fields of its own:

| Field | Value |
| :--- | :--- |
| `view` | How a block shows its items. See [Collections](collections.md). |
| `variant` | The Material 3 variant a block uses, such as `filled`. See [Collections](collections.md#variants). |
| `icon` | A Material Symbols name, such as `rocket_launch`. |

Any other field needs a schema.org name.

## Types

| Type | Folder |
| :--- | :--- |
| `WebPage` | `src/content/pages/` |
| `BlogPosting` | `src/content/posts/` |
| `Product` | `src/content/products/` |
| `Person` | `src/content/people/` |
| `ImageObject` | `src/content/media/` |

Pages, posts and products are Markdown: the fields in the front matter and the text in the body. People and media records are JSON.

A page, post or product is at its `url`, a path such as `/pricing/`. The home page's `url` is `/`.

A product sells through `offers`:

```markdown
---
"@type": Product
name: Pro plan
url: /products/pro/
description: Everything in Basic, plus a custom domain.
image: /media/pro.webp
offers:
  price: 19
  priceCurrency: EUR
creativeWorkStatus: Published
---
```

## Status

`creativeWorkStatus` is `Draft` or `Published`.

- `Draft` is saved but not on the site.
- `Published` is on the site. A published item whose `datePublished` is in the future appears at that time.

This name is not in the code yet. The code stores the field as `status`, with `draft`, `unlisted` or `scheduled`, and leaves it out when the page is published (`site/content.config.ts`).

## References

A reference is a name or a path, never a number:

- `"author": "ada"` points to `src/content/people/ada.json`.
- `"image": "/media/pro.webp"` points to `public/media/pro.webp`.

A media record holds what belongs to the file. `src/content/media/pro.json`:

```json
{
  "@type": "ImageObject",
  "contentUrl": "/media/pro.webp",
  "description": "The Pro plan's dashboard on a laptop.",
  "width": 1200,
  "height": 800
}
```

`description` is the image's alt text. An image without a `description` is decorative. `width` and `height` are plain numbers, the image's size in pixels, which the CMS writes when it stores the file, and a component that needs the image's aspect ratio reads them.

## Blocks

The body of a page, post or product is Markdown. A block that Markdown can't express is a fenced code block with the info string `block`, holding the block's fields in YAML:

````markdown
# Our plans

```block
"@type": ItemList
view: price-cards
itemListElement:
  - "@type": Product
    name: Basic
    offers: { price: 9, priceCurrency: EUR }
  - "@type": Product
    name: Pro
    offers: { price: 19, priceCurrency: EUR }
```
````

## JSON-LD

The site writes one schema.org JSON-LD graph per page from the stored data: the `WebSite`, the organization, the page's own type with its fields, and its `BreadcrumbList`. Paths become full addresses, and a resolved reference becomes a full object, so `"author": "ada"` becomes the `Person`. A page with `noindex` gets no JSON-LD.

## Read more

- [Schema.org](https://schema.org): the vocabulary for every field and type name, and how it is written as JSON-LD.
- [schema-dts](https://github.com/google/schema-dts): Google's TypeScript types for schema.org.
- [Material Symbols](https://fonts.google.com/icons): the icon names the `icon` field takes.
- [Collections](collections.md): how a block shows its items with `view`.
- [Editor](editor.md): how writers make and publish pages, posts and products.
