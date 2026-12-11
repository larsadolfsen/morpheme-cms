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

The columns are the fields that any item has, in a fixed order, and nothing about the columns is stored. A field no item has gets no column. This order is Morpheme's choice.

| Order | Column | Read from |
| :--- | :--- | :--- |
| 1 | the item's name, with its `icon` or `image` | `name`, linked by `url` |
| 2 | the type fields, for example the price | for example `offers` |
| 3 | the text | `description` |

- The column header is the field's label from the site's language file.
- The `ItemList`'s own `name` is the table's `<caption>`, and its `url` is a "Show all" link after the table. See [The list itself](../../develop/collections.md#the-list-itself).
- An item whose type field is empty leaves the cell empty.

## HTML

A theme draws the stored data above as a native table. The headers "Name", "Price" and "Description" are examples: a real header is the field's label from the site's language file.

```html
<table class="mo-table">
  <caption>Plans</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Price</th>
      <th scope="col">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row"><a href="/products/basic/">Basic</a></th>
      <td>€9</td>
      <td>One site and a free domain.</td>
    </tr>
    <tr>
      <th scope="row"><a href="/products/pro/">Pro</a></th>
      <td>€19</td>
      <td>Everything in Basic, plus a custom domain.</td>
    </tr>
  </tbody>
</table>
<a href="/pricing/">Show all</a>
```

The `th scope="row"` on the name cell is Morpheme's choice, so a screen reader announces the item's name with each value.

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
