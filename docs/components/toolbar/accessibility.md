# Toolbar

What a toolbar's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role:** a toolbar has the `toolbar` role and a name
- **Keyboard:** Tab or the arrow keys move between its controls, and Space or Enter activates one

## Keep it when you extend it

A block or part built on the toolbar keeps these guarantees when it follows these rules:

1. Give the toolbar `role="toolbar"` and a name with `aria-label`
2. Keep every control reachable with Tab or the arrow keys

```html
<div class="mo-toolbar mo-toolbar--floating" role="toolbar" aria-label="Text">…</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/toolbars/accessibility) of toolbars in Material 3

## What's missing

None.

## Open questions

None.
