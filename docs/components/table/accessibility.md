# Data table

What a data table's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Region:** the table is a native `table` in a scroll box with `role="region"`, a name, and `tabindex="0"`, so the keyboard can scroll it and a screen reader announces its name
- **Headers:** each column header is a `th` with `scope="col"`, so a screen reader names the column with each value. An empty cell stays empty
- **Row headers:** each cell of the first column is a `th` with `scope="row"`, so a screen reader names the row with each value
- **Sorting:** in a sortable table, each column header holds a button, and the sorted column's `th` has `aria-sort` of `ascending` or `descending`. Pressing it sorts the rows by that column, then reverses, then clears. The sort changes only what the visitor sees, and the order of the rows in the data stays. Numbers sort as numbers and dates as dates
- **Keys:** a screen reader moves through the cells with its own table commands. The table has no arrow-key handling, which would fight those commands

## Keep it when you extend it

A block or part built on the data table keeps these guarantees when it follows these rules:

1. Use a native `table`, so the roles and the table commands come with it
2. Keep the `th` elements and their `scope`
3. Name the scroll box and keep `tabindex="0"`, so the keyboard can scroll it
4. Give the scroll box a visible focus indicator, and a way to reach every column on a narrow screen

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

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
