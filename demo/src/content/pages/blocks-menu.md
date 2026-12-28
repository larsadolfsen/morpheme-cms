---
id: tfdj6
title: "Menu"
description: "A menu shown as tabs, with drop-downs, shown live."
path: "/blocks/menu/"
seoTitle: "Menu | Morpheme"
seoDescription: "A menu shown as tabs, with drop-downs, shown live."
---

# Menu

A special block for the header: one of your menus as a row of tabs.

[All blocks](/blocks/)


## Drop-downs from expanded up

The main menu. From a window 840 pixels wide, a page with sub-pages has a button that opens them.

:::block{#thxy8}
{
  "@type": "ItemList",
  "componentType": "MenuTabs",
  "source": {
    "@id": "menu"
  },
  "entryMode": "dynamic",
  "dropDowns": false,
  "breakpoints": {
    "expanded": {
      "dropDowns": true
    }
  }
}
:::

## A long menu

The menu named Long menu. When the tabs don't fit, the row scrolls sideways.

:::block{#s81ug}
{
  "@type": "ItemList",
  "componentType": "MenuTabs",
  "source": {
    "@id": "mobile-menu"
  },
  "entryMode": "dynamic",
  "dropDowns": false
}
:::

[A header with a sidebar on each side](/sidebar-header/)

## Sidebar

The main menu in a sidebar. Its button opens it over the page on a narrow window, and beside the page on a wide one, where it stays open. A page with sub-pages opens its own level.

:::block{#fk2wb}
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

:::block{#zuy1f}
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
