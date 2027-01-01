# Image and text block

The markup, classes, and tokens of the image and text block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with the `componentType` `PlainCard` |
| Markup, classes, and tokens | The plain card's. See [Plain card](../../../components/card/plain.md) |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../../apps/overview.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../../apps/overview.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Draw each entry with the [plain card's](../../../components/card/plain.md#html) markup
3. Add `mo-card--media-leading` or `mo-card--media-trailing` when `mediaPlacement` is `Leading` or `Trailing`. The card puts the media on top in a narrow window by itself
4. Name the block for screen readers with the heading right above it, with `aria-labelledby`
5. Apply its other settings: `supportingTextLines`, `moreText`, `columnSpan`, `imageOpensIn`, `breakpoints`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the [Plain card](../../../components/card/plain.md#tokens) page
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../../apps/templates.md), in `templates/image-and-text.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Image and text template",
  "text": "## Our bakery\n\n::block{#b6h2}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b6h2",
      "componentType": "PlainCard",
      "mediaPlacement": "Leading",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "e3n8",
          "position": 1,
          "item": {
            "@type": "Thing",
            "name": "Baked every morning",
            "description": "We start at four, so the bread is warm when you come in.",
            "image": {
              "@id": "m3q7z",
              "description": "Six loaves cooling on a wooden shelf"
            },
            "potentialAction": [
              {
                "@id": "a4t6",
                "name": "See our bread",
                "target": "/bread/",
                "componentType": "FilledButton"
              }
            ]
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
