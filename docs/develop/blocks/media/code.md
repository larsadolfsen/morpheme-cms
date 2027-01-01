# Media block

The markup, classes, and tokens of the media block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with its `componentType` |
| Markup, classes, and tokens | The component's. See its [Code](../../../components/card/code.md) tab |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../../apps/overview.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../../apps/overview.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Choose the component from `componentType` and draw each entry with the [Card](../../../components/card/code.md) component's markup
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`
4. Apply its settings: `columnSpan`, `imageOpensIn`, `filterBy`, `breakpoints`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/card/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../../apps/templates.md), in `templates/media.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Media template",
  "text": "## Media\n\n::block{#m6a1}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "m6a1",
      "componentType": "FilledCard",
      "columnSpan": 2,
      "imageOpensIn": "lightbox",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "m6a2",
          "position": 1,
          "item": {
            "@type": "ImageObject",
            "@id": "m2k4",
            "description": "Fishing boats in the old harbor",
            "caption": "The harbor at dawn",
            "keywords": [
              "harbor"
            ]
          }
        },
        {
          "@type": "ListItem",
          "@id": "m6a3",
          "position": 2,
          "item": {
            "@type": "VideoObject",
            "@id": "v5n2",
            "name": "How we bake the bread",
            "embedUrl": "https://www.youtube.com/embed/abc123",
            "thumbnailUrl": {
              "@id": "m4t7"
            }
          }
        }
      ]
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Card code](../../../components/card/code.md), for its markup, classes, and tokens

## What's missing

None.

## Open questions

None.
