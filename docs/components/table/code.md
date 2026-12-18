# Data table

The markup, classes, and tokens of a data table, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-table`, in an outlined card, `mo-outlined-card` |
| Variant classes | None |
| Tokens | None of its own: `--mo-comp-divider-*`, `--mo-comp-list-list-item-*`, and `--mo-comp-list-focus-indicator-color` |

## Markup

The table is a native `table` in an outlined card that scrolls sideways on a narrow screen:

```html
<div
  class="mo-outlined-card mo-outlined-card--not-prose mo-outlined-card--in-text mo-block-table mo-block-table__grid"
  role="region"
  aria-label="Plans"
  tabindex="0"
>
  <table>
    <thead>
      <tr>
        <th scope="col" class="mo-block-table__left">Plan</th>
        <th scope="col" class="mo-block-table__left">Description</th>
        <th scope="col" class="mo-block-table__right">Price</th>
        <th scope="col" class="mo-block-table__left">Unit</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row" class="mo-block-table__left"><a href="/products/basic/">Basic</a></th>
        <td class="mo-block-table__left">One site and a free domain.</td>
        <td class="mo-block-table__right">€9</td>
        <td class="mo-block-table__left">per month</td>
      </tr>
      <tr>
        <th scope="row" class="mo-block-table__left"><a href="/products/pro/">Pro</a></th>
        <td class="mo-block-table__left">Everything in Basic, plus a custom domain.</td>
        <td class="mo-block-table__right">€19</td>
        <td class="mo-block-table__left">per month</td>
      </tr>
    </tbody>
  </table>
</div>
```

A cell's class is its column's alignment: `left`, `center`, or `right`.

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

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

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
<div class="mo-outlined-card mo-outlined-card--not-prose mo-outlined-card--in-text mo-block-table mo-block-table__grid mo-block-price-list" role="region" aria-label="Prices" tabindex="0">
  <table>
    <thead>
      <tr>
        <th scope="col" class="mo-block-table__left">Name</th>
        <th scope="col" class="mo-block-table__right">Price</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row" class="mo-block-table__left">Basic</th>
        <td class="mo-block-table__right">€9 per month</td>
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
