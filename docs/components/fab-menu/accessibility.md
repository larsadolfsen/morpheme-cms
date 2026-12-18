# FAB menu

What a FAB menu's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the FAB's name says what the menu holds, like "New". The close button's name is "Close menu", and `aria-expanded` tells a screen reader its state
- **Items:** each item is a tab stop, named by its label. Space or Enter activates it
- **Escape:** Escape closes the menu and puts the focus back on the FAB

## Keep it when you extend it

A FAB menu you build keeps these guarantees when it follows these rules:

1. Use the FAB menu's classes and elements, so the roles and tab stops come with them
2. Set `aria-expanded` and `aria-controls` on the FAB, and update `aria-expanded` when the menu opens or closes
3. Make every item a link or a button with a visible label
4. Close the menu with Escape and return the focus to the FAB

```html
<button type="button" class="mo-fab mo-fab--primary" aria-expanded="true" aria-controls="create" aria-label="Close menu">
  <svg aria-hidden="true">…</svg>
</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/fab-menu/accessibility) of FAB menus in Material 3

## What's missing

None.

## Open questions

None.
