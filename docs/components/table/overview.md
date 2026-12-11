# Data table

A data table shows each entry of an `ItemList` as a row, with one column for each part the entries have.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b4m9`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `DataTable` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `breakpoints` | The changes from a breakpoint upward | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `bolt` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Product` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: a column, as plain text. A link when the `item` has a `url` | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: a column, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: a column, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `offers` | On the `item`: the price: `price`, a number like `19`, `priceCurrency`, an ISO 4217 code like `EUR`, and `priceSpecification.unitText`, like `per month` | schema.org, [Product](https://schema.org/Product) |
| `additionalProperty` | On the `item`: one column each: a `PropertyValue` with the column header in `name` and the cell in `value` | schema.org, [additionalProperty](https://schema.org/additionalProperty) |
| `url` | On the `item`: a path, like `/products/basic/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-table`, in an outlined card, `mo-card mo-is-outlined` |
| Variant classes | None |
| Tokens | None of its own: `--mo-comp-divider-*`, `--mo-comp-list-list-item-*`, and `--mo-comp-list-focus-indicator-color` |

## Example

A `DataTable` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Product",
        "name": "Basic",
        "description": "One site and a free domain.",
        "url": "/products/basic/",
        "offers": {
          "price": 9,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        }
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Product",
        "name": "Pro",
        "description": "Everything in Basic, plus a custom domain.",
        "url": "/products/pro/",
        "offers": {
          "price": 19,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        }
      }
    }
  ]
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| Data table | `DataTable` |

## Add a table

In the editor, open the insert menu and choose **Table**.

To add one from code or AI, save a block with `componentType` set to `DataTable`. See [Saving](../../develop/data.md#saving).

## Markup

The table is a native `table` in an outlined card that scrolls sideways on a narrow screen:

```html
<div
  class="mo-card mo-is-outlined mo-is-not-prose mo-is-in-text mo-block-table mo-block-table__grid"
  role="region"
  aria-label="Plans"
  tabindex="0"
>
  <table>
    <thead>
      <tr>
        <th scope="col" class="mo-block-table__left">Name</th>
        <th scope="col" class="mo-block-table__left">Description</th>
        <th scope="col" class="mo-block-table__right">Price</th>
        <th scope="col" class="mo-block-table__left">Unit</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="mo-block-table__left"><a href="/products/basic/">Basic</a></td>
        <td class="mo-block-table__left">One site and a free domain.</td>
        <td class="mo-block-table__right">€9</td>
        <td class="mo-block-table__left">per month</td>
      </tr>
      <tr>
        <td class="mo-block-table__left"><a href="/products/pro/">Pro</a></td>
        <td class="mo-block-table__left">Everything in Basic, plus a custom domain.</td>
        <td class="mo-block-table__right">€19</td>
        <td class="mo-block-table__left">per month</td>
      </tr>
    </tbody>
  </table>
</div>
```

A cell's class is its column's alignment: `left`, `center`, or `right`.

## Fields

A data table reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes. A column shows only when an entry has its part, in this order:

| Column | Field | On |
| :--- | :--- | :--- |
| Media | `image`, `video`, or an avatar from `image` | `item` |
| Media | `icon`, `iconColor` | `ListItem` |
| Text | `name`, a link when the `item` has a `url` | `item` |
| Text | `disambiguatingDescription` | `item` |
| Text | `description` | `item` |
| Text | The price, from `offers` | `item` |
| Text | The unit, from `offers.priceSpecification.unitText` | `item` |
| Text | Each `additionalProperty`, with its `name` as the column header, in the order of the first entry | `item` |
| Last | `potentialAction`, the buttons | `item` |

A column that's empty in every row is left out. The table's accessible name is the heading right above it, with `aria-labelledby`. See [Data table columns](../../foundations/layout.md#data-table-columns).

Every table on a page is a data table. A table the writer pastes or types becomes one, with each row an entry, the first column its `name`, and every other column an `additionalProperty`.

A data table fills the row and doesn't use `columnSpan`. It keeps the value. See [Grid](../../foundations/layout.md#grid).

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

## Accessibility

- The table is a native `table` in a scroll box with `role="region"`, a name, and `tabindex="0"`, so the keyboard can scroll it and a screen reader announces its name.
- Each column header is a `th` with `scope="col"`, so a screen reader names the column with each value. An empty cell stays empty.
- A screen reader moves through the cells with its own table commands. The table has no arrow-key handling, which would fight those commands.
- If you make a theme, keep the `th` elements and their `scope`, a visible focus indicator on the scroll box, the text contrast, and a way to reach every column on a narrow screen.

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and where each part shows
- [List](../list/overview.md), for entries with only a name and a line of text
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Divider](https://m3.material.io/components/divider) and [Lists](https://m3.material.io/components/lists) in Material 3, the parts a data table is built from

## Notes

- The code stores a table as a grid of cells with `header`, `striped`, and an alignment per column, not as the entries of an `ItemList` (`src/standard/table/index.tsx:15-19`, `src/standard/table/view.ts:3-15`, `src/standard/table/rows.mjs`).
- The code draws every cell as plain text, with no link and no media column (`theme/blocks/table/View.tsx:36-38`).
- The code labels the table with `aria-label`, from the block's own setting, not with `aria-labelledby` from the heading above.

## Open questions

These aren't decided yet:

- Whether `additionalProperty` on an `item` type that schema.org doesn't list it on is a deviation from schema.org. schema.org lists it on some types, like `Product` and `Place`.
