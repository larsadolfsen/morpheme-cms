# Steps block

The markup, classes, and tokens of the steps block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with its `componentType` |
| Markup, classes, and tokens | The component's. See its [Code](../../../components/steps/code.md) tab |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../apps.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Choose the component from `componentType` and draw each entry with the [Steps](../../../components/steps/code.md) component's markup
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`
4. Apply its settings: `itemListOrder`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/steps/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../apps.md#templates-from-an-app), in `templates/steps.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Steps template",
  "text": "## Steps\n\n::block{#b4s2}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b4s2",
      "componentType": "Steps",
      "itemListOrder": "https://schema.org/ItemListOrderAscending",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "s1a1",
          "position": 1,
          "item": {
            "@type": "HowToStep",
            "name": "Choose a theme",
            "description": "Pick the look of your frontend."
          }
        },
        {
          "@type": "ListItem",
          "@id": "s2b2",
          "position": 2,
          "item": {
            "@type": "HowToStep",
            "name": "Write a page",
            "description": "Add text and blocks."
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
- [Steps code](../../../components/steps/code.md), for its markup, classes, and tokens

## What's missing

None.

## Open questions

None.
