# Cookie list block

The markup, classes, and tokens of the cookie list block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` |
| Markup, classes, and tokens | The component's. See its [Code](../../../components/table/code.md) tab |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../apps.md#what-an-app-adds) |

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the block's `source`, which is always `site:cookies`
2. Choose the component from `componentType` and draw each entry with the [Data table](../../../components/table/code.md) component's markup
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/table/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../apps.md#templates-from-an-app), in `templates/cookie-list.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Cookie list template",
  "text": "## Cookie list\n\n::block{#b8c4}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b8c4",
      "componentType": "DataTable",
      "source": "site:cookies"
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
