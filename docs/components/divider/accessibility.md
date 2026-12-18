# Divider

What a divider's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role:** a divider between groups has the `separator` role, from the `hr` element
- **Focus:** a divider never takes the focus
- **Meaning:** a divider only shows a grouping that the markup already gives, like separate lists, so it never carries meaning by itself

## Keep it when you extend it

A block or part built on the divider keeps these guarantees when it follows these rules:

1. Use an `hr` element for a divider between groups, so the role comes with it
2. Use a hidden `div` for a line that only decorates
3. Group content in the markup first, with lists or headings, and let the line follow
4. Never put a divider in the tab order

```html
<hr class="mo-divider">
<hr class="mo-divider mo-divider--vertical" aria-orientation="vertical">
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/divider/accessibility) of dividers in Material 3

## What's missing

None.

## Open questions

None.
