# Buttons block

The markup, classes, and tokens of the buttons block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with its `componentType` |
| Markup, classes, and tokens | The component's. See its [Code](../../../components/button-group/code.md) tab |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../apps.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Choose the component from `componentType` and draw each entry with the [Button group](../../../components/button-group/code.md) component's markup
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/button-group/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../apps.md#templates-from-an-app), in `templates/buttons.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Buttons template",
  "text": "## Buttons\n\n::block{#b2g6}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b2g6",
      "componentType": "StandardButtonGroup",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "g1a1",
          "position": 1,
          "item": {
            "@type": "Thing",
            "name": "Book a table",
            "url": "/book/"
          }
        },
        {
          "@type": "ListItem",
          "@id": "g2b2",
          "position": 2,
          "item": {
            "@type": "Thing",
            "name": "See the menu",
            "url": "/menu/"
          }
        }
      ]
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Button group code](../../../components/button-group/code.md), for its markup, classes, and tokens

## What's missing

None.

## Open questions

None.
