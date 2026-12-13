# Chip

What a chip stores and reads: its names, values, and fields

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `keywords` | A list of tags on a post or page, each plain text, like `["recipes", "vegan"]` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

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

The blog page reads each post's tags:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `keywords` | A post or page | One chip for each tag |

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#tags-and-seo-words), for `keywords`

## What's missing

- The variant pages have no stored data: the JSON that the editor saves for each variant.

## Open questions

None.
