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

Secondary tabs go below primary tabs, to split one page further.

:::block{#pp6ec}
{
  "@type": "ItemList",
  "componentType": "SecondaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "w2h6k",
      "position": 1,
      "name": "Tabs",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/tabs/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "m8d3x",
      "position": 2,
      "name": "Lists",
      "item": {
        "@type": "WebPage",
        "url": "/blocks/lists/"
      }
    }
  ]
}
:::

## A menu with drop-downs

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

The menu named Long menu. When the tabs don't fit, the row scrolls sideways.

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
