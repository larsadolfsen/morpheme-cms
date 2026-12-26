# Content types from apps

Your app adds a type of content, like events or recipes, and each item can have its own page

Pages are built in. Every other content type comes from an app, like posts from the [Blog](preinstalled/blog.md) app, or recipes, events, or products: all the items of one schema.org type, each with the same fields. The CMS has no products of its own.

- **Items:** each item is a row of its own, with `Draft`, `Published`, and `Archived`, scheduling, tags, and search, as for a post
- **Pages:** optional. A content type with a `path`, like `/recipes/`, gives each item a page at its own address, and a changed address keeps the old one in `previousUrls`, which redirects. Team members can be a content type with no pages
- **Showing it:** any entries block [reads its entries](../develop/blocks.md#make-a-block-dynamic) from the content type, or from one of its [collections](../data/pages-and-posts.md#collections-categories-and-tags), when its Dynamic setting is on, as cards, a list, a carousel, or a table. An entry in any list can also [refer to](../data/entries-and-item-types.md#references) one item by `@id`
- **Editor:** each content type has its own screen, where a person makes, edits, and archives its items
- **Stored entries:** a block's own entries, typed in on the page, need no content type

## Types come from the catalog

Each content type comes from Morpheme's catalog of definitions, so a type works the same way on every site and in every app. A definition is built from schema.org and holds:

- **The type:** like `Recipe`
- **The fields the form shows:** like `name`, `image`, `recipeIngredient`, and `cookTime`, with schema.org's names
- **Pages:** whether its items get pages, and the address they start with

A new version of a definition can add fields, but never drops or renames one, so no site loses data.

- **Extra fields:** a field the type's schema.org type doesn't have is defined once for the content type, with a name and a type, the way Shopify defines metafields. Each item stores only its value, as a `PropertyValue` in `additionalProperty`, with a `propertyID` that names the definition
- **Subtypes:** a type can have subtypes, like a product that's a computer, which keep its fields and add their own

## Who installs a content type

- **An app:** names the content types it needs in `contentTypes` in its `app.json`, like `[{ "type": "Event", "path": "/events/" }]`. Installing the app installs the content type
- **The owner:** the Content types app, from the Appstore, lets a person with the `apps` permission install any type from the catalog, and add more of the type's schema.org fields
- **Once per type:** a content type is installed once. When a second app names the same type, it uses the one that's there, so two apps never hold two versions of products
- **Removing:** a content type stays while an installed app or the Content types app still names it. Then it's archived with its items, which are marked and skipped, so installing it again brings them back, and the archive deletes them after 30 days

An app adds what's special to a content type, like an ingredients block or a checkout, and never a version of the type of its own.

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
