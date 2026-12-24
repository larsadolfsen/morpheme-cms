# Menu block

The markup, classes, and tokens of the Menu block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with `componentType: MenuTabs` |
| Markup, classes, and tokens | The [Tabs](../../../components/tabs/code.md) component's, and the [Menu](../../../components/menu/code.md) component's for drop-downs |

## Markup

The tabs are links in a `nav` named by the menu. A drop-down is a button beside the tab, so the tab stays a link to its page, and a list of links in a `popover`. The tab of an item with no link is the button itself, and a link that opens in a new tab has the `open_in_new` icon after its label:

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
    <li>
      <button type="button" class="mo-tabs__tab" popovertarget="more-menu">More</button>
      <ul id="more-menu" class="mo-menu" popover="auto">
        <li>
          <a class="mo-menu__item" href="https://example.com/gift-cards/" target="_blank" rel="noopener">Gift cards<svg aria-hidden="true">…</svg></a>
        </li>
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
4. Where `dropDowns` is `true`, add a button and a `popover` list for each item with a link and sub-pages
5. Render an item with no link as a button with its own `popover` list, also where `dropDowns` is `false`
6. For an item with `opensInNewTab`, add `target="_blank"`, `rel="noopener"`, and the `open_in_new` icon after the label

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
