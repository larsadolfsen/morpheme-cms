# Icon button

What an icon button's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** an icon button's name describes its action, like "Copy link", never the icon
- **Tooltip:** on the web, an icon button shows its name in a [plain tooltip](../tooltip/plain.md) on hover and on focus
- **Toggle:** a toggle icon button has `aria-pressed`. Its icon is outlined when off and filled when on
- **Keys:** each icon button is one tab stop. Space or Enter activates it

## Keep it when you extend it

A block built on the icon button keeps these guarantees when it follows these rules:

1. Use the icon button's classes and elements, so the roles and tab stops come with them
2. Give every icon button a name in `aria-label`, because it has no visible label
3. Name the action, never the icon, such as "Share on LinkedIn" instead of "Share icon"
4. Hide the icon from screen readers with `aria-hidden="true"`

```html
<button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Copy link">
  <svg aria-hidden="true">…</svg>
</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/icon-buttons/accessibility) of icon buttons in Material 3

## What's missing

None.

## Open questions

None.
