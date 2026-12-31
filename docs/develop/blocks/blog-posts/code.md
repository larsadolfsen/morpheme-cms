# Blog posts block

The markup, classes, and tokens of the blog posts block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | A `Blog` |
| Markup, classes, and tokens | The components'. With `design` `featured`, the newest post is a [plain card](../../../components/card/plain.md) with its image on the left, and the others are a [list](../../../components/list/code.md) |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../../apps/overview.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../../apps/overview.md#what-an-app-adds).

1. Read the blog's posts
2. Draw the result with the theme's components. An app reads only design tokens
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`
4. Apply its settings: `design`, `show`, `categories`, `count`, `order`, `picked`, `link`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the components the block draws with, listed on their Code tabs
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../../apps/templates.md), in `templates/blog-posts.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Blog posts template",
  "text": "## Blog posts\n\n::block{#b9p1}",
  "blocks": [
    {
      "@type": "Blog",
      "@id": "b9p1",
      "design": "featured",
      "show": "categories",
      "count": "3",
      "order": "newest"
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one


## What's missing

None.

## Open questions

None.
