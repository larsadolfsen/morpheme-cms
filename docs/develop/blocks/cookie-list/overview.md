# Cookie list block

The Cookie list block shows the cookies the site sets, in a table on the page

- Inserted as **Cookie list**, in the Content group
- One row for each cookie in the site's [cookie list](../../content-types.md#cookie-list): who sets it, its name, what it's for, how long it lasts, and its category
- It has no fields of its own: in the backend it opens the cookie list, so you edit each cookie in one place
- A [Table](../table/overview.md) block with `source` set to `site:cookies` reads the same list, and changes into any other component. The Cookie list block never does
- Not to be mixed up with the cookie banner, which asks visitors for consent

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Tools. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Cookie list**, in the Content group |
| Component | [Table](../table/overview.md) |
| Fields | None |

## When to use it

1. Use **Cookie list** for the cookie policy on a page, so the policy is never out of date
2. Use a [Table](../table/overview.md) block with `source` set to `site:cookies` when the list should change into another component, like a list or cards

## Example

The block on a page, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "b8c4",
  "componentType": "CookieList"
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Cookie banner](../../../apps/preinstalled/cookie-banner.md), for the cookie list, the policy, and the banner

## What's missing

None.

## Open questions

None.
