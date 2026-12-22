# Table block

The markup, classes, and tokens of the table block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with its `componentType` |
| Markup, classes, and tokens | The component's. See its [Code](../../../components/table/code.md) tab |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../apps.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Choose the component from `componentType` and draw each entry with the [Data table](../../../components/table/code.md) component's markup
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`
4. Apply its settings: `sortable`, `firstColumnHeader`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/table/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../apps.md#templates-from-an-app), in `templates/table.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Table template",
  "text": "## Table\n\n::block{#b4t5}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b4t5",
      "componentType": "DataTable",
      "sortable": true,
      "firstColumnHeader": "Plan",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "r1a1",
          "position": 1,
          "item": {
            "@type": "Product",
            "name": "Basic",
            "additionalProperty": [
              {
                "@type": "PropertyValue",
                "name": "Pages",
                "value": 10
              }
            ]
          }
        },
        {
          "@type": "ListItem",
          "@id": "r2b2",
          "position": 2,
          "item": {
            "@type": "Product",
            "name": "Plus",
            "additionalProperty": [
              {
                "@type": "PropertyValue",
                "name": "Pages",
                "value": 100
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
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Data table code](../../../components/table/code.md), for its markup, classes, and tokens

## What's missing

None.

## Open questions

None.
