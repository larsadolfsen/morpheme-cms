# Menu

What a menu's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Open and close:** Space or Enter opens a menu, and Escape closes it and puts the focus back on its button
- **Keys:** Up and Down step through the items, Home and End jump to the ends of the menu, and typing a letter jumps to the next item with that first letter. The left and right arrow keys open and close a submenu
- **Dismiss:** a menu opened from an element of your own closes on Escape, Tab, a chosen item, and a press outside it, and gives the focus back to the element when the focus was in the menu
- **Names:** each item's name is its label. The site's submenu links stay in the tab order, so Tab still goes through them

## Keep it when you extend it

A block or part built on the menu keeps these guarantees when it follows these rules:

1. Open the menu from a button with `commandfor` and `command="toggle-popover"`, so the browser keeps its expanded state
2. Give the button a name that says what the menu holds
3. Return the focus to the button when the menu closes
4. Give every item a visible label

```html
<button type="button" aria-expanded="false" aria-controls="menu-0" aria-label="Pages under Menu">
  <svg aria-hidden="true">…</svg>
</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/menus/accessibility) of menus in Material 3

## What's missing

None.

## Open questions

None.
