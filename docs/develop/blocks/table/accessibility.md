# Table block

What the table block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Structure:** a native `table`, named by the heading right above the block, with the first column as each row's header
- **Sorting:** a sortable column header is a button that says which way it sorts. See the [Data table accessibility](../../../components/table/accessibility.md) tab

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Data table accessibility](../../../components/table/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Table

::block{#b4t5}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Data table accessibility](../../../components/table/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
