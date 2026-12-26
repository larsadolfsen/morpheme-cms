# Products

The Products app adds products and services, each with a page of its own, and any block can show them as cards, a list, or a table

```json
{
  "name": "Products",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "sell",
  "description": "Adds products and services with their prices, and the pages that show them.",
  "role": "plugin",
  "job": "products",
  "contentTypes": [
    { "type": "Product", "path": "/products/" },
    { "type": "Service", "path": "/services/" }
  ]
}
```

## What it adds

| Part | What it is |
| :--- | :--- |
| Content types | `Product` and `Service`, each with a `name`, `description`, `image`, and a price in `offers`, at an address under `/products/` or `/services/` |
| Layouts | An item layout and a collection page for each type. Installing the app adds them as pages you edit in the editor |
| Menu | **Products** in the editor, with All products, All services, Layouts, and Collections |

The app has no block of its own. It manages the data, and every block that reads a list of entries shows it. A product also works as any other `item`, so a block can hold a `Product` next to an `Event` or a `Thing`. See [Item types](../../data/entries-and-item-types.md#item-types).

## Show products in a block

A block reads the products with `source`, and the `Product`'s type decides what each entry shows by default, like its price. Changing the block's `componentType` shows the same products as cards, a list, or a table. See [What a display shows](../../data/entries-and-item-types.md#what-a-display-shows).

The three newest products as outlined cards, as JSON in the `data` column of the block's row:

```json
{
  "@type": "ItemList",
  "@id": "b7p2",
  "componentType": "OutlinedCard",
  "entryMode": "dynamic",
  "source": "/products/",
  "numberOfItems": 3
}
```

A product, as JSON in the `data` column of its row:

```json
{
  "@type": "Product",
  "@id": "p5d3",
  "url": "/products/pro/",
  "name": "Pro",
  "description": "Everything in Basic, plus a custom domain.",
  "image": { "@id": "m3q7z" },
  "offers": {
    "price": 19,
    "priceCurrency": "EUR",
    "priceSpecification": { "unitText": "per month" }
  }
}
```

## Other kinds of items

A writer can change an item's type in its settings, and the MCP can too, so the same entry can be a `Product`, a `Service`, or any other [item type](../../data/entries-and-item-types.md#item-types). A type the app doesn't manage, like `Event`, shows in a block the same way, and another app manages its pages.

## Replace it

The Products app's job is `products`, and one app does it at a time. Another products app, like a shop, can take over without losing a product:

- **Same types:** it names `Product` and `Service` in `contentTypes`, so it uses the products that are there
- **Same address:** it keeps `/products/` and `/services/`, or the old addresses redirect
- **Its own parts:** it brings its own blocks and layouts. The products' text, images, prices, and collections stay as they are

Removing the Products app without another one archives the products, and installing it again brings them back. Links to a product must be handled first, as [Archive and delete](../../data/archive-and-delete.md) says.

## Read more

- [Apps](../overview.md), for how an app is built, installed, and replaced
- [Content types](../../data/pages-and-posts.md), for item types, what a display shows, and prices
- [Card](../../components/card/overview.md), [List](../../components/list/overview.md), and [Data table](../../components/table/overview.md), the components that show products
- [Product](https://schema.org/Product), [Service](https://schema.org/Service), and [Offer](https://schema.org/Offer) on schema.org

## What's missing

- A plan layout: one product highlighted with a badge such as "Most popular", a list of what each plan includes, and the price as the headline. A `Product` has no field for them yet.
- A price that isn't a number, like "Free" or "Contact us". `price` is a number, so the app needs a rule for it.

## Open questions

- Which fields store a highlighted product, its badge, and its list of what's included?
