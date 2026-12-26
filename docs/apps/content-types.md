# Content types from apps

Your app adds a type of content, like events or recipes, and each item can have its own page

An app that adds events, each with a page under `/events/`, has this in its `app.json`:

```json
"contentTypes": [{ "type": "Event", "path": "/events/" }]
```

## What a content type is

A content type is all the items of one schema.org type, each with the same fields. Pages are built in. Every other content type comes from an app, like posts from the [Blog](preinstalled/blog.md) app, or recipes, events, or products. The CMS has no products of its own.

- **Items:** each item is a row of its own. Like a post, it can be `Draft`, `Published`, or `Archived`, and it has scheduling, tags, and search
- **Pages:** optional. A content type with a `path`, like `/recipes/`, gives each item a page at its own address. When an address changes, the old one is kept in `previousUrls` and redirects. Team members can be a content type with no pages
- **Editor:** each content type has its own screen, where a person makes, edits, and archives its items

### Show the items

- **In a block:** any entries block can [read its entries](../develop/blocks.md#make-a-block-dynamic) from the content type, or from one of its [collections](../data/pages-and-posts.md#collections-categories-and-tags), when its Dynamic setting is on. It shows them as cards, a list, a carousel, or a table
- **One item:** an entry in any list can [refer to](../data/entries-and-item-types.md#references) one item by `@id`
- **Without a content type:** a block's own entries, typed in on the page, need none

## Types come from the catalog

The catalog is Morpheme's list of definitions, one for each content type. Every content type comes from it, so a type works the same way on every site and in every app.

A definition is built from schema.org and holds:

- **The type:** like `Recipe`
- **The fields the form shows:** like `name`, `image`, `recipeIngredient`, and `cookTime`, with schema.org's names
- **Pages:** whether its items get pages, and the address they start with

A new version of a definition can add fields. It never drops or renames one, so no site loses data.

- **Extra fields:** a field that the schema.org type doesn't have is defined once for the content type, with a name and a type, the way Shopify defines metafields. Each item stores only its value, as a `PropertyValue` in `additionalProperty`, with a `propertyID` that names the definition
- **Subtypes:** a type can have subtypes, like a product that's a computer. A subtype keeps the type's fields and adds its own

## Who installs a content type

- **An app:** it names the content types it needs in `contentTypes` in its `app.json`. Installing the app installs them
- **The owner:** the Content types app, from the Appstore, lets a person with the `apps` permission install any type from the catalog, and add more of the type's schema.org fields
- **Once per type:** a content type is installed once. When a second app names the same type, it uses the one that's there, so two apps never hold two versions of products
- **Never its own version:** an app adds what's special to a content type, like an ingredients block or a checkout. It never adds its own version of the type

### When a content type is removed

1. The content type stays while an installed app or the Content types app still names it
2. When none does, it's archived with its items, which are marked and skipped. Installing it again brings them back
3. After 30 days, the archive deletes them

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
