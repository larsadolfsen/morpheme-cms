# Cookie list block

What the cookie list block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Policy on a page:** the Table block that shows it is a native `table`, named by the heading right above the block, with the cookie's name as each row's header. See the [Data table accessibility](../../../components/table/accessibility.md) tab
- **Backend:** the block opens the list of cookies, which follows the backend's own rules

## Keep it when you extend it

1. Name the cookie policy with the heading right above its block, with `aria-labelledby`
2. Keep what the [Data table accessibility](../../../components/table/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Cookies

::block{#b8c4}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries

## What's missing

None.

## Open questions

- Does the Cookie list block stay, now that a [Table](../table/overview.md) block with `source` set to `site:cookies` shows the policy?
