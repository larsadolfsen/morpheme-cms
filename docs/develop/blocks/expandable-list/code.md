# Expandable list block

The markup, classes, and tokens of the expandable list block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with its `componentType` |
| Markup, classes, and tokens | The component's. See its [Code](../../../components/expandable-list/code.md) tab |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../apps.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Choose the component from `componentType` and draw each entry with the [Expandable list](../../../components/expandable-list/code.md) component's markup
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`
4. Apply its settings: `singleOpen`, `listMedia`, `numberOfItemsShown`, `columnSpan`, `breakpoints`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/expandable-list/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../apps.md#templates-from-an-app), in `templates/expandable-list.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Expandable list template",
  "text": "## Expandable list\n\n::block{#b4q1}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b4q1",
      "componentType": "StandardExpandableList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "q1a1",
          "position": 1,
          "item": {
            "@type": "Question",
            "name": "Can I change the theme later?",
            "description": "Yes. Your content stays as it is."
          }
        },
        {
          "@type": "ListItem",
          "@id": "q2b2",
          "position": 2,
          "item": {
            "@type": "Question",
            "name": "Does it need plugins?",
            "description": "No. Apps add what a frontend needs."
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
- [Expandable list code](../../../components/expandable-list/code.md), for its markup, classes, and tokens

## What's missing

None.

## Open questions

None.
