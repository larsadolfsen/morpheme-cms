# Tabs block

The markup, classes, and tokens of the tabs block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | An `ItemList` with its `componentType` |
| Markup, classes, and tokens | The [Tabs](../../../components/tabs/code.md) component's, and the [Menu](../../../components/menu/code.md) component's for submenus |
| Blocks folder | `blocks/<type>/` of an app. See [What an app adds](../../../apps/overview.md#what-an-app-adds) |

## Markup

The tabs of a menu are links in a `nav` named by the menu. A submenu is a button beside the tab, so the tab stays a link to its page, and a list of links in a `popover`. The tab of an item with no link is the button itself, and a link that opens in a new tab has the `open_in_new` icon after its label. With submenus on:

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

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../../apps/overview.md#what-an-app-adds).

1. Read the block's `entryMode`. A `static` block has its entries in `itemListElement`. A `dynamic` block gets them from `source`
2. Choose the component from `componentType` and draw each entry as a tab link in a `nav`, with the [Tabs](../../../components/tabs/code.md) component's markup and `aria-current="page"` on the open page
3. Draw the `icon` of each tab and submenu item, unless `showIcons` is `false`
4. Let the row scroll sideways, and scroll the chosen tab into view
5. Name the block for screen readers: a menu's `nav` by the menu's name, and any other with the heading right above it, with `aria-labelledby`
6. For a menu item with `opensInNewTab`, add `target="_blank"`, `rel="noopener"`, and the `open_in_new` icon after the label
7. For a menu where `dropDowns` is `true`, add a button and a `popover` list for each item with a link and sub-pages, and render an item with sub-pages and no link as a button with its own `popover` list
8. For a menu where `dropDowns` is `false`, hide an item with no page or address

## Use it in a theme

A theme never styles a block. It sets the tokens of the components the block uses, and the block follows.

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens listed on the component's [Code](../../../components/tabs/code.md) tab
3. Save the theme. The frontend shows the change within seconds

## Example

An app places this block in a [template](../../../apps/templates.md), in `templates/tabs.json`, so a writer can insert it with its text already in place:

```json
{
  "name": "Tabs template",
  "text": "## Tabs\n\n::block{#b7t3}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "b7t3",
      "componentType": "PrimaryTabs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "@id": "t1q8",
          "position": 1,
          "name": "Overview",
          "icon": "info",
          "item": {
            "@id": "p8x2k"
          }
        },
        {
          "@type": "ListItem",
          "@id": "t2w5",
          "position": 2,
          "name": "Code",
          "icon": "code",
          "item": {
            "@id": "p3m7d"
          }
        }
      ]
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Tabs code](../../../components/tabs/code.md), for its markup, classes, and tokens

## What's missing

None.

## Open questions

None.
