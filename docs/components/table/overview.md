# Table

A table shows items as rows with one column for each field the items have, drawn from an `ItemList` block with `view: table`.

```block
"@type": ItemList
view: table
name: Plans
url: /pricing/
itemListElement:
  - "@type": Product
    name: Basic
    url: /products/basic/
    description: One site and a free domain.
    offers: { price: 9, priceCurrency: EUR }
  - "@type": Product
    name: Pro
    url: /products/pro/
    description: Everything in Basic, plus a custom domain.
    offers: { price: 19, priceCurrency: EUR }
```

## Not a Material 3 component

Material 3 has no Table component. The components index on m3.material.io lists none, and a table is built from the Material 3 parts it uses: Divider and Lists.

- Divider is the line between rows.
- Lists give the row's text styles, height, padding and focus. Lists are continuous, vertical indexes of text and images, and a table row is the same kind of item.

Mapping a part's value onto a table is Morpheme's choice, and the pages say "inferred" where they do it. See [Specs](specs.md#tokens). See also [Collections](../../develop/collections.md#views).

## When to use it

These are Morpheme's guidelines, not Material 3's:

- Use a table when people compare items by one or more values, such as plans by price.
- Use a [list](../list/overview.md) when each item has only a name and a line of text.
- Use cards when each item needs a large image.

## Which views draw it

| `view` | Component |
| :--- | :--- |
| `table` | Table |

The other views of an `ItemList` draw other components, so a list of items can change its look without changing its data. See [Collections](../../develop/collections.md#views).

## What it reads

The columns are the fields that any item has, in a fixed order. A field no item has gets no column. This order is Morpheme's choice. A column's alignment is stored, and nothing else about a column is.

| Order | Column | Read from |
| :--- | :--- | :--- |
| 1 | the item's name, with its `icon` or `image` | `name` |
| 2 | the type fields, for example the price | for example `offers` |
| 3 | the text | `description` |

- The column header is the field's label from the site's language file.
- Morpheme: the block draws no `<caption>` and no "Show all" link. The scroll box is named with `aria-label`.
- An item whose type field is empty leaves the cell empty.

## HTML

The block draws the stored data as a native table in an outlined card that scrolls sideways on a narrow screen. The headers "Name", "Price" and "Description" are examples. The code draws a table's cells as plain text, in the order of the stored columns (`theme/blocks/table/View.tsx`).

```html
<div
  class="mo-card mo-is-outlined mo-is-not-prose mo-is-in-text mo-block-table mo-block-table__grid"
  role="region"
  aria-label="Table"
  tabindex="0"
>
  <table>
    <thead>
      <tr>
        <th scope="col" class="mo-block-table__left">Name</th>
        <th scope="col" class="mo-block-table__right">Price</th>
        <th scope="col" class="mo-block-table__left">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="mo-block-table__left">Basic</td>
        <td class="mo-block-table__right">€9</td>
        <td class="mo-block-table__left">One site and a free domain.</td>
      </tr>
      <tr>
        <td class="mo-block-table__left">Pro</td>
        <td class="mo-block-table__right">€19</td>
        <td class="mo-block-table__left">Everything in Basic, plus a custom domain.</td>
      </tr>
    </tbody>
  </table>
</div>
```

The `aria-label` is the word "Table" in the site's language. The header row is `thead` with `th scope="col"`, and every other cell is a `td`. The class on a cell is its column's alignment: `left`, `center` or `right`.

## Tokens

A table has no tokens of its own. A theme overrides the tokens of the parts it uses. The mapping is inferred, and [Specs](specs.md#tokens) says where each value comes from.

```css
:root {
  --mo-divider-color: var(--mo-color-outline-variant);
  --mo-divider-thickness: 1px;
  --mo-list-list-item-container-color: var(--mo-color-surface);
  --mo-list-list-item-label-text-color: var(--mo-color-on-surface);
  --mo-list-list-item-supporting-text-color: var(--mo-color-on-surface-variant);
}
```

## Read more

- [Specs](specs.md): anatomy, fields, states, measurements and tokens.
- [Guidelines](guidelines.md): what to put in a table and how it adapts.
- [Accessibility](accessibility.md): what the base theme guarantees and what a theme must keep.
- [Collections](../../develop/collections.md#views): the views of an `ItemList` and the list itself.
- [Design tokens](../../foundations/design-tokens.md): how `--mo-` names are made.
- [Divider](https://m3.material.io/components/divider) in Material Design 3: the line between rows.
- [Lists](https://m3.material.io/components/lists) in Material Design 3: the row's text styles, height, padding and focus.

## Notes

- The code stores a table as a grid of cells with `header`, `striped` and a per-column alignment, not as the items of an `ItemList` (`src/standard/table/index.tsx:15-19`, `src/standard/table/view.ts:3-15`, `src/standard/table/rows.mjs`).
- The column mapping above, from the fields of the items to the columns, the field labels as headers and the name column with its `icon` or `image`, has no code yet. The block draws the cells as plain text, with no link in a row (`theme/blocks/table/View.tsx:36-38`). If the target has a name column that links to the item's `url`, that is not drawn today.
