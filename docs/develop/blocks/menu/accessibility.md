# Menu block

What the Menu block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmark:** the row is a `navigation` landmark named by the menu
- **Links:** each tab with a page or address is a native link, and the chosen tab is marked as the current page
- **Drop-downs:** a button named "Pages under" and the item's label opens each one, and for an item with no link the button is the tab, named by its label. Space or Enter opens it, Escape closes it, and Tab goes through its links
- **Scrolling:** a tab that gets the focus scrolls into view

## Keep it when you extend it

1. Keep the tabs that open pages as links, not as a tab list
2. Keep a drop-down's links a plain list, not an application menu
3. Name each drop-down button after its item

```html
<button type="button" aria-label="Pages under Services" popovertarget="services-menu">
  <svg aria-hidden="true">…</svg>
</button>
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Tabs accessibility](../../../components/tabs/accessibility.md), for what the component guarantees

## What's missing

None.

## Open questions

None.
