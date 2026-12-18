# FAB

What a FAB's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a FAB's name describes its action, like "New page"
- **Tooltip:** on the web, a FAB shows its name in a [plain tooltip](../tooltip/plain.md) on hover and on focus
- **Keys:** a FAB is one tab stop. Space or Enter activates it
- **Order:** a FAB comes after the screen's content in the source, so the keyboard reaches it after the content

## Keep it when you extend it

A FAB you build or place keeps these guarantees when it follows these rules:

1. Use the FAB's classes and elements, so the roles and tab stops come with them
2. Name the action in `aria-label`, never the icon
3. Hide the icon from screen readers with `aria-hidden="true"`
4. Put the FAB after the content in the source

```html
<button type="button" class="mo-fab mo-fab--primary-container" aria-label="New page">
  <svg aria-hidden="true">…</svg>
</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/floating-action-button/accessibility) of FABs in Material 3

## What's missing

None.

## Open questions

None.
