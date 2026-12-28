---
id: hpm72
title: "Tabs"
description: "Primary and secondary tabs that link related pages or show a menu, shown live."
path: "/blocks/tabs/"
seoTitle: "Tabs | Morpheme"
seoDescription: "Primary and secondary tabs that link related pages or show a menu, shown live."
---

# Tabs

Drawn by the Tabs component: the Tabs block.

[All blocks](/blocks/)


## Tabs with icons

Each tab opens a page, with its icon above its label. The tab of the page you are on is chosen.

:::block{#hcmzw}
{
  "@type": "ItemList",
  "componentType": "PrimaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "bvtit",
      "position": 1,
      "name": "Tabs",
      "icon": "info",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/tabs/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "cx13x",
      "position": 2,
      "name": "Buttons",
      "icon": "favorite",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/buttons/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "zwuzc",
      "position": 3,
      "name": "Steps",
      "icon": "school",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/steps/"
      }
    }
  ]
}
:::

## Secondary tabs

Secondary tabs go below primary tabs, to split one page further. On a narrow window, the row scrolls to the tab of the page you are on.

:::block{#pp6ec}
{
  "@type": "ItemList",
  "componentType": "SecondaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "m8d3x",
      "position": 1,
      "name": "Lists",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/lists/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "q4n7t",
      "position": 2,
      "name": "Buttons",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/buttons/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "v9c2r",
      "position": 3,
      "name": "Steps",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/steps/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "k3f8z",
      "position": 4,
      "name": "Cards",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/cards/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "w2h6k",
      "position": 5,
      "name": "Tabs",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/tabs/"
      }
    }
  ]
}
:::

## A menu with submenus

The main menu. From a window 840 pixels wide, a page with sub-pages has a button that opens them.

:::block{#ohcz8}
{
  "@type": "ItemList",
  "componentType": "PrimaryTabs",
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

The menu named Long menu, with its icons and without submenus. Its item More has no link, so it's hidden here. When the tabs don't fit, the row scrolls sideways.

:::block{#bak3m}
{
  "@type": "ItemList",
  "componentType": "PrimaryTabs",
  "source": {
    "@id": "mobile-menu"
  },
  "entryMode": "dynamic",
  "dropDowns": false
}
:::
