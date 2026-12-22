# Cookie list block

The Cookie list block opens the list of cookies in the backend, while the cookie policy on a page is a Table block

- Inserted as **Cookie list**, in the Content group
- It has no fields of its own: in the backend it opens the list of cookies
- The cookie policy on a page is a [Table](../table/overview.md) block with `source` set to `site:cookies`, so it changes into any other component
- Not to be mixed up with the cookie banner, which keeps an app's settings, has no Dynamic setting, and never changes into another block

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Tools. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Cookie list**, in the Content group |
| Component | None of its own |
| Fields | None |

## When to use it

1. Use **Cookie list** to reach the list of every cookie an installed app lists, plus the ones a scanner added
2. Use a [Table](../table/overview.md) block with `source` set to `site:cookies` for the cookie policy on a page, so the policy is never out of date. See the [Cookie banner](../../../apps/cookie-banner.md) app

## Example

The cookie policy on a page, as a Table block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b8c4",
  "componentType": "DataTable",
  "source": "site:cookies"
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Cookie banner](../../../apps/cookie-banner.md), for the cookie list, the policy, and the banner

## What's missing

- What the Cookie list block stores in a page, since it has no fields

## Open questions

- Does the Cookie list block stay, now that a [Table](../table/overview.md) block with `source` set to `site:cookies` shows the policy?
