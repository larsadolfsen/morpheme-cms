# Menu block

The markup, classes, and tokens of the Menu block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with `componentType: MenuTabs` |
| Markup, classes, and tokens | The [Tabs](../../../components/tabs/code.md) component's, and the [Menu](../../../components/menu/code.md) component's for drop-downs |

## Markup

The tabs are links in a `nav` named by the menu. A drop-down is a button beside the tab, so the tab stays a link to its page, and a list of links in a `popover`:

```html
<nav class="mo-tabs mo-tabs--primary" aria-label="Main menu">
  <ul>
    <li>
      <a class="mo-tabs__tab" href="/services/" aria-current="page">Services</a>
      <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Pages under Services" popovertarget="services-menu">
        <svg aria-hidden="true">…</svg>
      </button>
      <ul id="services-menu" class="mo-menu" popover="auto">
        <li><a class="mo-menu__item" href="/services/design/">Design</a></li>
      </ul>
    </li>
    <li><a class="mo-tabs__tab" href="/contact/">Contact</a></li>
  </ul>
</nav>
```

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the menu that `source` names
2. Render each top-level item as a tab link in a `nav`, with `aria-current="page"` on the open page
3. Let the row scroll sideways, and scroll the chosen tab into view
4. Where `dropDowns` is `true`, add a button and a `popover` list for each item with sub-pages

## Use it in a theme

A theme never styles a block. It sets the tokens of the tabs and the menu, and the block follows.

```css
:root {
  --mo-comp-primary-navigation-tab-active-indicator-color: var(--mo-sys-color-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one

## What's missing

None.

## Open questions

None.
