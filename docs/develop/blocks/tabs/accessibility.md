# Tabs block

What the tabs block's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Links:** each tab with a page or address is a native link, and the chosen tab is marked as the current page
- **Landmark:** a menu's row is a `navigation` landmark named by the menu
- **Submenus:** a button named "Pages under" and the item's label opens each one, and for an item with no link the button is the tab, named by its label. Space or Enter opens it, Escape closes it, and Tab goes through its links
- **Scrolling:** a tab that gets the focus scrolls into view
- **Keys:** see the [Tabs accessibility](../../../components/tabs/accessibility.md) tab

## Keep it when you extend it

A block built on this one keeps these guarantees when it follows these rules:

1. Name the block with the heading right above it, with `aria-labelledby`, or a menu's row with the menu's name, and store no name in the block
2. Use the native element of each part, like a link for an entry with a `url`, and keep the tabs that open pages as links, not as a tab list
3. Keep the alt text of every image, or mark it `decorative`
4. Keep a submenu's links a plain list, not an application menu
5. Name each submenu button after its item
6. Keep what the [Tabs accessibility](../../../components/tabs/accessibility.md) tab guarantees

A page's text names the block with its heading, then places the block:

```markdown
## Tabs

::block{#b7t3}
```

A submenu button named after its item:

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
