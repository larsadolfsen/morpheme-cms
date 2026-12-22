# Steps block

What the steps block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names it, with `aria-labelledby`
- **Order:** the steps are an ordered list, so a screen reader announces each number. See the [Steps accessibility](../../../components/steps/accessibility.md) tab

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`
3. Keep the alt text of every image, or mark it `decorative`
4. Keep what the [Steps accessibility](../../../components/steps/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Steps

::block{#b4s2}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and the components that show their entries
- [Steps accessibility](../../../components/steps/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
