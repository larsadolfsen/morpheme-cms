# HTML block

The markup, classes, and tokens of the HTML block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | A `WebPageElement` with its `text` |
| Markup, classes, and tokens | The stored HTML, as it is |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../apps.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the block's `text`
2. Write the HTML into the page where the block sits
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the components the block draws with, listed on their Code tabs
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../apps.md#templates-from-an-app), in `templates/html.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "HTML code template",
  "text": "## HTML code\n\n::block{#b5h1}",
  "blocks": [
    {
      "@type": "WebPageElement",
      "@id": "b5h1",
      "text": "<div class=\"booking\" data-service=\"calendar\"></div>"
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries


## What's missing

None.

## Open questions

None.
