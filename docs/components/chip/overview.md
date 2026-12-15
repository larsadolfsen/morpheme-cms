# Chip

A chip is a small, rounded label for a tag, a filter, or a choice

- Use a chip for a tag, a filter, or a short choice
- Four variants: assist, filter, input, suggestion
- On the site, filter chips show a blog's tags
- In the editor, input chips hold a post's tags, and filter chips filter lists

## Variants

There are four chip variants. Each reads the same data, so the variant you use depends on what the chip does.

| Variant |
| :--- |
| [Assist chip](assist.md) |
| [Filter chip](filter.md) |
| [Input chip](input.md) |
| [Suggestion chip](suggestion.md) |

Material 3 Expressive recommends only filter and input chips. Assist and suggestion chips are baseline variants.

## When to use a chip

1. Use a filter chip to show a tag or a category that narrows a list
2. Use an input chip for a value a person has entered, such as a tag, that can be removed
3. Use an assist chip for a smart action related to what is on the screen
4. Use a suggestion chip for a reply or a search suggestion
5. Use a [button](../button/overview.md) for an action that is not a tag or a choice

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | The rounded shape |
| Label | `keywords` or `category` | The tag or category, as plain text |
| Remove button | None | On an input chip only, with its own name |

## Example

A post's tags, which the blog page shows as filter chips, as JSON in the `data` column of its row:

```json
{
  "@type": "BlogPosting",
  "@id": "p8x2k",
  "name": "Vegan lasagne",
  "keywords": ["recipes", "vegan"]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Content types](../../foundations/content-types.md#tags-and-seo-words), for `keywords`
- [Overview](https://m3.material.io/components/chips/overview), [Specs](https://m3.material.io/components/chips/specs), [Guidelines](https://m3.material.io/components/chips/guidelines), and [Accessibility](https://m3.material.io/components/chips/accessibility) of chips in Material 3

## What's missing

None.

## Open questions

None.
