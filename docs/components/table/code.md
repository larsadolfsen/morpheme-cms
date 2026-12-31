# Data table

The markup, classes, and tokens of a data table, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Import | `@theme/ui/DataTable`: `DataTable` |
| Class | `mo-data-table` |
| Element classes | `mo-data-table__header-cell`, `mo-data-table__row`, `mo-data-table__cell` |
| Variant classes | `mo-data-table--striped` |
| Attributes | `data-table-source`: the address of a JSON list to draw the rows from when the page opens. Each entry fills a copy of the row in the table's `<template data-table-template>`, where `data-table-value` names the value an element shows |
| Tokens | None of its own: `--mo-comp-divider-*`, `--mo-comp-list-list-item-*`, `--mo-comp-list-focus-indicator-color`, and `--mo-sys-shape-corner-extra-small` for its corners |

## Markup

The table is a native `table` in a `div` with an outline that scrolls sideways on a narrow screen:

```html
<div class="mo-data-table" role="region" aria-label="Plans" tabindex="0">
  <table>
    <thead>
      <tr>
        <th scope="col" class="mo-data-table__header-cell">Plan</th>
        <th scope="col" class="mo-data-table__header-cell">Description</th>
        <th scope="col" class="mo-data-table__header-cell mo-data-table__header-cell--numeric">Price</th>
        <th scope="col" class="mo-data-table__header-cell">Unit</th>
      </tr>
    </thead>
    <tbody>
      <tr class="mo-data-table__row">
        <th scope="row" class="mo-data-table__cell"><a href="/products/basic/">Basic</a></th>
        <td class="mo-data-table__cell">One site and a free domain.</td>
        <td class="mo-data-table__cell mo-data-table__cell--numeric">€9</td>
        <td class="mo-data-table__cell">per month</td>
      </tr>
      <tr class="mo-data-table__row">
        <th scope="row" class="mo-data-table__cell"><a href="/products/pro/">Pro</a></th>
        <td class="mo-data-table__cell">Everything in Basic, plus a custom domain.</td>
        <td class="mo-data-table__cell mo-data-table__cell--numeric">€19</td>
        <td class="mo-data-table__cell">per month</td>
      </tr>
    </tbody>
  </table>
</div>
```

For striped rows, add `mo-data-table--striped` beside `mo-data-table`. It gives every second row a background.

A cell starts at the leading edge of its column. A modifier on each header cell and cell of a column changes that:

- **Numbers:** `mo-data-table__header-cell--numeric` and `mo-data-table__cell--numeric` align the column to the trailing edge
- **Centered:** `mo-data-table__header-cell--center` and `mo-data-table__cell--center` center the column

## Tokens

A data table has no tokens of its own. If you make a theme, fill the tokens of the parts it uses:

```css
:root {
  --mo-comp-divider-color: var(--mo-sys-color-outline-variant);
  --mo-comp-divider-thickness: 1px;
  --mo-comp-list-list-item-container-color: var(--mo-sys-color-surface);
  --mo-comp-list-list-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-list-focus-indicator-color: var(--mo-sys-color-secondary);
}
```

## Use a data table in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the block's entries. Every part that any entry has is a column. See [Data](data.md)
2. Render a `div` with `role="region"`, a name, and `tabindex="0"` around a native `table`
3. Render each column header as a `th` with `scope="col"`, the first column's cell as a `th` with `scope="row"`, and each other value as a `td`
4. Link the `name` when the `item` has a `url`

## Use a data table in a theme

A theme changes a data table by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the parts a data table is built from, because it has no tokens of its own
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-list-list-item-container-color: var(--mo-sys-color-surface-container-low);
}
```

## Build a block on the data table

A new block can reuse the data table's classes, so every theme styles it. A price list block shows each product as a row.

1. Create the app's block folder, `src/apps/shop/blocks/price-list/`
2. Store the block as an `ItemList` whose entries are `Product` items, with their price in `offers`:

```json
{
  "@type": "ItemList",
  "@id": "p5l8",
  "componentType": "DataTable",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e8p1", "position": 1, "item": { "@type": "Product", "name": "Basic", "offers": { "price": 9, "priceCurrency": "EUR", "priceSpecification": { "unitText": "per month" } } } }
  ]
}
```

3. Render the entries with the data table's classes, and a class of the block's own for anything extra:

```html
<div class="mo-data-table mo-block-price-list" role="region" aria-label="Prices" tabindex="0">
  <table>
    <thead>
      <tr>
        <th scope="col" class="mo-data-table__header-cell">Name</th>
        <th scope="col" class="mo-data-table__header-cell mo-data-table__header-cell--numeric">Price</th>
      </tr>
    </thead>
    <tbody>
      <tr class="mo-data-table__row">
        <th scope="row" class="mo-data-table__cell">Basic</th>
        <td class="mo-data-table__cell mo-data-table__cell--numeric">€9 per month</td>
      </tr>
    </tbody>
  </table>
</div>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token

## What's missing

None.

## Open questions

None.
