# Tabs block

What the tabs block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Links:** each tab is a native link, and the chosen tab is marked as the current page
- **Keys:** see the [Tabs accessibility](../../../components/tabs/accessibility.md) tab

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Tabs accessibility](../../../components/tabs/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Tabs

::block{#b7t3}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Tabs accessibility](../../../components/tabs/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
