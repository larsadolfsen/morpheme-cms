# Badge

What a badge's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Text:** a screen reader reads a badge's count or status after the item's name, from text that is visually hidden
- **Contrast:** a badge and its surroundings differ in contrast by 3:1 or more with the default color roles, error and on-error

## Keep it when you extend it

A block or part built on the badge keeps these guarantees when it follows these rules:

1. Hide the badge itself with `aria-hidden="true"`
2. Repeat its count or status in visually hidden text after the item's name
3. Keep contrast of 3:1 or more between the badge and what is behind it
4. Never use a badge as the only way to see a status

```html
<span class="mo-badge mo-badge--small" aria-hidden="true"></span><span class="mo-visually-hidden">, new</span>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/badges/accessibility) of badges in Material 3

## What's missing

None.

## Open questions

None.
