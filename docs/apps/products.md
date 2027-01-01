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

The app has no block of its own. It manages the products and services, and every block that reads a list of entries shows them.

A product also works like any other `item`, so one block can hold a `Product` next to an `Event` or a `Thing`. See [Item types](../data/entries-and-item-types.md#item-types).

## Show products in a block

Set the block's `source` to the products' address, like `/products/`. The type `Product` decides what each entry shows by default, like its price. Change the block's `componentType` to show the same products as cards, a list, or a table. See [What a display shows](../data/entries-and-item-types.md#what-a-display-shows).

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
  "image": { "@id": "m3q7z", "description": "The start page of the Pro plan" },
  "offers": {
    "price": 19,
    "priceCurrency": "EUR",
    "priceSpecification": { "unitText": "per month" }
  }
}
```

## Other kinds of items

The same entry can be a `Product`, a `Service`, or any other [item type](../data/entries-and-item-types.md#item-types). A writer changes the type in the item's settings, and an assistant changes it through the MCP.

A type this app doesn't manage, like `Event`, shows in a block the same way. Another app manages its pages.

## Replace it

The Products app's job is `products`. One app does it at a time, and another products app, like a shop, can take over without losing a product:

- **Same types:** it names `Product` and `Service` in `contentTypes`, so it uses the products that are there
- **Same address:** it keeps `/products/` and `/services/`, or the old addresses redirect
- **Its own parts:** it brings its own blocks and layouts. The products' text, images, prices, and collections stay as they are

If you remove the Products app and no other app takes over, the products are archived. Installing it again brings them back. Handle the links to a product first, as [Archive and delete](../data/archive-and-delete.md) says.

## Read more

- [Apps](overview.md), for how an app is built, installed, and replaced
- [Content types](../data/pages-and-posts.md), for item types, what a display shows, and prices
- [Card](../components/card/overview.md), [List](../components/list/overview.md), and [Data table](../components/table/overview.md), the components that show products
- [Product](https://schema.org/Product), [Service](https://schema.org/Service), and [Offer](https://schema.org/Offer) on schema.org

## What's missing

- A plan layout: one product highlighted with a badge such as "Most popular", a list of what each plan includes, and the price as the headline. A `Product` has no field for them yet.
- A price that isn't a number, like "Free" or "Contact us". `price` is a number, so the app needs a rule for it.

## Open questions

- Which fields store a highlighted product, its badge, and its list of what's included?
