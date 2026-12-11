# Chip

Chips help people enter information, make selections, filter content, or trigger actions.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `keywords` | A list of tags on a post or page, each plain text, like `["recipes", "vegan"]` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-chip` |
| Variant classes | Assist chip: `mo-is-assist`<br>Filter chip: none, the default<br>Input chip: `mo-is-input`<br>Suggestion chip: `mo-is-suggestion` |
| Tokens | `--mo-comp-assist-chip-*`, `--mo-comp-filter-chip-*`, `--mo-comp-input-chip-*`, `--mo-comp-suggestion-chip-*` |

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

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/chips/overview):

- Use chips to let people enter information or filter content.
- Material 3 Expressive has two variants, filter and input. Assist and suggestion chips are baseline variants.

## Variants

| Variant |
| :--- |
| [Assist chip](assist.md) |
| [Filter chip](filter.md) |
| [Input chip](input.md) |
| [Suggestion chip](suggestion.md) |

Material 3 Expressive recommends only filter and input chips. Assist and suggestion chips are baseline variants.

## Where Morpheme uses it

- **Site:** Filter chips show the tags on the blog page.
- **Editor:** Input chips show a post's tags, and filter chips filter the editor's lists, like the media library.

## Fields

The blog page reads each post's tags:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `keywords` | A post or page | One chip for each tag |

## Markup

A chip that opens a page is an `a` element. A chip that does something on the page is a `button`, with `aria-pressed` when it can be chosen. A set of chips has a name:

```html
<div class="mo-chip-set" role="group" aria-label="Filter images">
  <button type="button" class="mo-chip mo-is-filter" aria-pressed="true">Food</button>
  <button type="button" class="mo-chip mo-is-filter" aria-pressed="false">Harbor</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A chip's name is its label. A remove button has its own name, like "Remove vegan".
- Chips have the `button` role, and a set where only one can be chosen uses the radio role. A link chip keeps the link role.
- Tab moves to the chips, and Space or Enter activates or chooses one.
- A chip's label and outline keep at least 3:1 contrast with the background, so the base theme uses the outline color role, not outline variant.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every chip.

## Deviations from Material 3

None.

## Read more

- [Content types](../../foundations/content-types.md#tags-and-seo-words), for `keywords`
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/chips/overview), [Specs](https://m3.material.io/components/chips/specs), [Guidelines](https://m3.material.io/components/chips/guidelines), and [Accessibility](https://m3.material.io/components/chips/accessibility) of chips in Material 3

## Notes

- The code stores tags as `categories` (`site/content.config.ts`).
