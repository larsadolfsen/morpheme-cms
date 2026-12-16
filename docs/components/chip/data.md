# Chip

What a chip stores and reads: its names, values, and fields

## Tags

A chip reads the tags or categories of an entry. Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `keywords` | A post, a page, or an image | List of text | No | The tags, each plain text, like `["recipes", "vegan"]` |
| `category`, or `recipeCategory` on a `Recipe` | An entry whose type has a category | Text | No | The category, as plain text |

See [CreativeWork](https://schema.org/CreativeWork) on schema.org.

## Example

A post's tags, which the blog page shows as filter chips, as JSON in the `data` column of its row:

```json
{
  "@type": "BlogPosting",
  "@id": "p8x2k",
  "name": "Vegan lasagne",
  "keywords": [
    "recipes",
    "vegan"
  ]
}
```

## Fields

A list of entries, like the blog page, reads each entry's tags or categories:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `keywords` | Any entry, like a post, a page, or an image | One chip for each tag |
| `category`, or `recipeCategory` on a `Recipe` | An entry whose type has a category, like a product | One chip for each category |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../develop/content-types.md#tags-and-seo-words), for `keywords`, and [Collections, categories, and tags](../../develop/content-types.md#collections-categories-and-tags), for `category`

## What's missing

None.

## Open questions

None.
