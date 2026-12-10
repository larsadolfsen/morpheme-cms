# Data

Morpheme stores content as plain files with schema.org names and plain values, and writes schema.org JSON-LD from them.

```markdown
---
"@type": Article
name: Why we moved to Morpheme
description: A faster site in an afternoon.
author: lars
image: /media/pro.webp
datePublished: 2026-12-01
creativeWorkStatus: Published
---

We moved our site in an afternoon.
```

This file is `src/content/posts/why-we-moved.md`. Its slug is `why-we-moved`, and the post is at `/why-we-moved/`.

## Names

- Every field has its [schema.org](https://schema.org) name: `name`, `description`, `image`, `datePublished`, `dateModified`, `author`, `offers`.
- Values are plain. A title is a string, a date is an ISO 8601 date, a price is a number.
- Morpheme has three fields of its own:

| Field | Value |
| :--- | :--- |
| `slug` | The item's file name without its extension. It isn't written inside the file. |
| `view` | How a block shows its items. See [Collections](collections.md). |
| `icon` | A [Material Symbols](https://fonts.google.com/icons) name, such as `rocket_launch`. |

Any other field needs a schema.org name.

## Types

| Type | Folder | Address |
| :--- | :--- | :--- |
| `WebPage` | `src/content/pages/` | `/<slug>/`; the page `home` is `/` |
| `Article` | `src/content/posts/` | `/<slug>/` |
| `Product` | `src/content/products/` | `/products/<slug>/` |
| `Person` | `src/content/people/` | none |
| `ImageObject` | `src/content/media/` | the file in `public/media/` |

Pages, posts and products are Markdown: the fields in the front matter and the text in the body. People and media records are JSON.

A product sells through `offers`:

```markdown
---
"@type": Product
name: Pro plan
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

## References

A reference is a slug or a path, never a number:

- `"author": "lars"` points to `src/content/people/lars.json`.
- `"image": "/media/pro.webp"` points to `public/media/pro.webp`.

A media record holds what belongs to the file. `src/content/media/pro.json`:

```json
{
  "@type": "ImageObject",
  "contentUrl": "/media/pro.webp",
  "description": "The Pro plan's dashboard on a laptop."
}
```

`description` is the image's alt text. An image without a `description` is decorative.

## Blocks

The body of a page, post or product is Markdown. A block that Markdown can't express is a fenced code block with the info string `block`, holding the block's fields in YAML:

````markdown
# Our plans

```block
"@type": ItemList
view: price-cards
itemListElement:
  - name: Basic
    offers: { price: 9, priceCurrency: EUR }
  - name: Pro
    offers: { price: 19, priceCurrency: EUR }
```
````

## JSON-LD

The site writes one schema.org JSON-LD graph per page from the stored data: the `WebSite`, the organization, the page's own type with its fields, and its `BreadcrumbList`. A resolved reference becomes a full object, so `"author": "lars"` becomes the `Person`. A page with `noindex` gets no JSON-LD.
