# Menu

A menu opens a short list of pages or actions next to the thing that opened it

- Use a menu for a short list of choices that belong to one button
- On the site, a menu shows a page's sub-pages in the header, from a [tabs block](../../develop/blocks/tabs/overview.md) with **Show submenus** on
- A link that opens in a new tab has the `open_in_new` icon after its label
- In the editor, menus hold the actions of a row or a block, and the choices of a text field
- A menu opens on hover and with the button beside the item
- A [text field menu](text-field-menu.md) opens a menu of choices from a field

## When to use a menu

1. Use a menu for a short list of related pages or actions behind one button
2. Use a [list](../list/overview.md) when the entries should always be visible
3. Use a [button group](../button-group/overview.md) for a few actions that fit in a row
4. Use a [FAB menu](../fab-menu/overview.md) for the related actions of a FAB

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Button | The button that opens and closes the menu |
| Container | The surface that holds the items |
| Item | A link or an action, with a label |
| Leading icon | A menu item's `icon`, in a [tabs block](../../develop/blocks/tabs/overview.md)'s submenu with **Show icons** on |
| Trailing icon | `open_in_new`, on a link that opens in a new tab |
| Submenu | A menu inside an item |
| Panel | A wide menu under a header link, with a column for each sub-page that has pages of its own. See [Nesting and tabs](../navigation-rail/overview.md#nesting-and-tabs) |

## Example

The menu that opens a page's sub-pages in the header:

```html
<a href="/menu/">Menu</a>
<button type="button" aria-expanded="false" aria-controls="menu-0" aria-label="Pages under Menu">
  <svg aria-hidden="true">…</svg>
</button>
<ul id="menu-0" class="mo-menu">
  <li><a class="mo-menu__item" href="/menu/lunch/">Lunch</a></li>
</ul>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/menus/overview), [Specs](https://m3.material.io/components/menus/specs), [Guidelines](https://m3.material.io/components/menus/guidelines), and [Accessibility](https://m3.material.io/components/menus/accessibility) of menus in Material 3

## What's missing

None.

## Open questions

None.
