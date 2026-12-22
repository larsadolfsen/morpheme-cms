# Cookie list block

The markup, classes, and tokens of the cookie list block, and how to use and extend them in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Markup, classes, and tokens | None of its own. The cookie policy on a page is drawn by the [Table](../table/code.md) block |

## Use it in an app

1. Read the block's `source`, `site:cookies`, for the list of cookies
2. Draw each cookie with the component the block's `componentType` names, like the [data table](../../../components/table/code.md)
3. Name the block for screen readers with the heading right above it, with `aria-labelledby`

## Use it in a theme

A theme never styles a block. It sets the tokens of the data table, listed on its [Code](../../../components/table/code.md) tab.

## Example

An app places the cookie policy in a [template](../../apps.md#templates-from-an-app), in `templates/cookie-policy.json`:

```json
{
  "name": "Cookie policy",
  "text": "## Cookies\n\n::block{#b8c4}",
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

## What's missing

None.

## Open questions

- Does the Cookie list block stay, now that a [Table](../table/overview.md) block with `source` set to `site:cookies` shows the policy?
