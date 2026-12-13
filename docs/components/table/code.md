# Data table

The markup, classes, and tokens of a data table

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-table`, in an outlined card, `mo-card mo-is-outlined` |
| Variant classes | None |
| Tokens | None of its own: `--mo-comp-divider-*`, `--mo-comp-list-list-item-*`, and `--mo-comp-list-focus-indicator-color` |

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

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token

## What's missing

None.

## Open questions

None.
