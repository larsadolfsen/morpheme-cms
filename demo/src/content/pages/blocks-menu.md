---
id: tfdj6
title: "Menu"
description: "A menu in a sidebar, shown live."
path: "/blocks/menu/"
seoTitle: "Menu | Morpheme"
seoDescription: "A menu in a sidebar, shown live."
---

# Menu

One of your menus in a sidebar. The Tabs block shows [a menu as tabs](/blocks/tabs/).

[All blocks](/blocks/)


[A header with a sidebar on each side](/sidebar-header/)

## Sidebar

The main menu in a sidebar. Its button opens it over the page on a narrow window, and beside the page on a wide one, where it stays open. A page with sub-pages opens its own level.

:::block{#thxy8}
{
  "@type": "ItemList",
  "componentType": "NavigationSidebar",
  "source": {
    "@id": "menu"
  },
  "entryMode": "dynamic"
}
:::

## Sidebar on the right

:::block{#s81ug}
{
  "@type": "ItemList",
  "componentType": "NavigationSidebar",
  "source": {
    "@id": "menu"
  },
  "entryMode": "dynamic",
  "side": "Trailing"
}
:::

## Sub-pages that fold out

The sub-pages are in the same list, under their page. The arrow opens and closes them, and the page's name goes to the page.

:::block{#fk2wb}
{
  "@type": "ItemList",
  "componentType": "NavigationSidebar",
  "source": {
    "@id": "menu"
  },
  "entryMode": "dynamic",
  "nesting": "FoldOut"
}
:::

## Fold out from expanded and up

A window under 840 pixels wide shows one level at a time. A wider one folds the sub-pages out.

:::block{#zuy1f}
{
  "@type": "ItemList",
  "componentType": "NavigationSidebar",
  "source": {
    "@id": "menu"
  },
  "entryMode": "dynamic",
  "breakpoints": {
    "expanded": {
      "nesting": "FoldOut"
    }
  }
}
:::
