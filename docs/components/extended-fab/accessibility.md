# Extended FAB

What an extended FAB's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the icon and the label are one tab stop, named by the label. It needs no tooltip
- **Collapsed:** while it shows only its icon, it keeps its name, so a screen reader still reads the label
- **Order:** it comes after the page's content and before the footer in the source, so the keyboard reaches it after the content

## Keep it when you extend it

An extended FAB you build or place keeps these guarantees when it follows these rules:

1. Use the extended FAB's classes and elements, so the roles and tab stops come with them
2. Keep the label in the element, even when it is hidden visually, so the name stays
3. Put the extended FAB after the content and before the footer

```html
<a class="mo-extended-fab mo-extended-fab--small mo-extended-fab--primary-container" href="/book/">
  <svg aria-hidden="true">…</svg>
  <span class="mo-extended-fab__label">Book an appointment</span>
</a>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/extended-fab/accessibility) of extended FABs in Material 3

## What's missing

None.

## Open questions

None.
