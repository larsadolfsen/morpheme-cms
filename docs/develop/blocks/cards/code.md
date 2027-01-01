# Cards block

The markup, classes, and tokens of the cards block, and how to use and extend it in an app or a theme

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
4. Apply its settings: `supportingTextLines`, `cardMedia`, `mediaPlacement`, `moreText`, `columnSpan`, `imageOpensIn`, `breakpoints`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/card/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../../apps/templates.md), in `templates/cards.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Cards template",
  "text": "## Cards\n\n::block{#b4m9}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b4m9",
      "componentType": "OutlinedCard",
      "supportingTextLines": 2,
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "e1a7",
          "position": 1,
          "item": {
            "@type": "Thing",
            "name": "Fast",
            "description": "Pages open in a moment.",
            "image": {
              "@id": "m1fa",
              "description": "A runner crossing a finish line"
            },
            "url": "/speed/"
          }
        },
        {
          "@type": "ListItem",
          "@id": "e2c4",
          "position": 2,
          "icon": "shield",
          "item": {
            "@type": "Thing",
            "name": "Safe",
            "description": "Built to keep your content safe."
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
