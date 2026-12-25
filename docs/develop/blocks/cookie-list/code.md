# Cookie list block

The markup, classes, and tokens of the cookie list block, and how to use and extend them in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Markup, classes, and tokens | None of its own. The [Table](../table/code.md) component draws it |

## Use it in an app

1. Read the site's [cookie list](../../content-types.md#cookie-list) through the gateway's storage contract, or place the block and let it read the list itself
2. Draw each cookie as a row of the [data table](../../../components/table/code.md), in the order of the categories, then by who sets it and its name
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`

## Use it in a theme

A theme never styles a block. It sets the tokens of the data table, listed on its [Code](../../../components/table/code.md) tab.

## Example

An app places the block in a [template](../../apps.md#templates-from-an-app), in `templates/cookie-policy.json`:

```json
{
  "name": "Cookie policy",
  "text": "## Cookies\n\n::block{#b8c4}",
  "blocks": [
    {
      "@type": "WebPageElement",
      "@id": "b8c4",
      "componentType": "CookieList"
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
