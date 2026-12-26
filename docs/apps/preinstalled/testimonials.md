# Testimonials

The Testimonials app adds customer quotes as reviews, and any block can show them as cards or a list

```json
{
  "name": "Testimonials",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "format_quote",
  "description": "Adds customer quotes, and the page that lists them.",
  "role": "plugin",
  "job": "testimonials",
  "contentTypes": [
    { "type": "Review", "path": "/testimonials/" }
  ]
}
```

## What it adds

| Part | What it is |
| :--- | :--- |
| Content type | `Review`, a quote from a customer, at an address under `/testimonials/` |
| Layouts | An item layout and a collection page. Installing the app adds them as pages you edit in the editor |
| Menu | **Testimonials** in the editor, with All testimonials, Layouts, and Collections |

The app has no block of its own. It manages the quotes, and every block that reads a list of entries shows them. A `Review` also works as any other `item`, so a block can hold a quote next to a `Thing` or a `Product`. See [Item types](../../data/entries-and-item-types.md#item-types).

## A quote

A quote is a `Review`, as JSON in the `data` column of its row:

```json
{
  "@type": "Review",
  "@id": "t4k8",
  "url": "/testimonials/maya/",
  "author": { "@type": "Person", "name": "Maya, bakery owner" },
  "disambiguatingDescription": "A customer since 2024",
  "reviewBody": "I update the menu from my phone before we open.\n\nIt takes two minutes.",
  "image": { "@id": "m3q7z" },
  "keywords": ["editing"],
  "position": 1
}
```

| Field | Holds |
| :--- | :--- |
| `author` | The person who said it, with their role if you like, in `name` |
| `reviewBody` | The quote. A blank line starts a new paragraph |
| `disambiguatingDescription` | One short line of context, like where the quote comes from |
| `image` | A reference to the person's media record. Without one, the entry shows the first letter of the name |
| `keywords` | The tags, which a block can filter by |
| `position` | The quote's place among all of them |

A `Review` can also have a [rating](../../data/prices-ratings-and-event-times.md#rating).

## Show quotes in a block

A block reads the quotes with `source`, and the `Review` type decides what each entry shows by default. Changing the block's `componentType` shows the same quotes as cards or a list. See [What a display shows](../../data/entries-and-item-types.md#what-a-display-shows).

All quotes tagged `editing` as outlined cards, as JSON in the `data` column of the block's row:

```json
{
  "@type": "ItemList",
  "@id": "b2w6",
  "componentType": "OutlinedCard",
  "entryMode": "dynamic",
  "source": "/testimonials/",
  "filter": {
    "match": "any",
    "rules": [{ "field": "keywords", "comparison": "contains", "value": "editing" }]
  }
}
```

- **All quotes:** leave out `filter`
- **A few tags:** one rule for each tag, with `match` set to `any`
- **Picked by hand:** the block stores entries, and each entry's `item` is a [reference](../../data/entries-and-item-types.md#references) to a quote, like `{ "@id": "t4k8" }`, so it always shows the quote as it is now
- **How many:** `numberOfItems` limits the quotes the block reads

## Replace it

The Testimonials app's job is `testimonials`, and one app does it at a time. Another reviews app can take over without losing a quote:

- **Same type:** it names `Review` in `contentTypes`, so it uses the quotes that are there
- **Same address:** it keeps `/testimonials/`, or the old addresses redirect
- **Its own parts:** it brings its own blocks and layouts. The quotes, their images, and their tags stay as they are

Removing the Testimonials app without another one archives the quotes, and installing it again brings them back.

## Read more

- [Apps](../overview.md), for how an app is built, installed, and replaced
- [Content types](../../data/pages-and-posts.md), for item types, what a display shows, and ratings
- [Blocks](../../develop/blocks.md#make-a-block-dynamic), for how a block reads its entries from a `source`
- [Card](../../components/card/overview.md) and [List](../../components/list/overview.md), the components that show quotes
- [Review](https://schema.org/Review) and [Person](https://schema.org/Person) on schema.org

## What's missing

- A cut for a long quote, with a way to read the rest, and a button to filter a list by tag. A card and a list show the whole quote and every entry
- Whether each quote has a page of its own, or only the collection page at `/testimonials/`
- Which field a card or a list shows as the quote's supporting text: `reviewBody`, which a `Review` stores, or the base's `description`. [What a display shows](../../data/entries-and-item-types.md#what-a-display-shows) names neither for a `Review` yet

## Open questions

None.
