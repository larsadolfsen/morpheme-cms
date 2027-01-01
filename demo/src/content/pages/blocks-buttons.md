---
id: l7kkt
title: "Buttons"
description: "Every kind of button, shown live."
path: "/blocks/buttons/"
seoTitle: "Buttons | Morpheme"
seoDescription: "Every kind of button, shown live."
---

# Buttons

Drawn by the Button component: the Buttons block.

[All blocks](/blocks/)


## Buttons

Send visitors to a page, start a call or open a pop-up. Pick a style for each button: filled, tonal, outlined or text.

:::block{#x922p}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "cftl0",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Filled",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "k7cqx",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "tuxd0",
      "position": 3,
      "componentType": "OutlinedButton",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "ex5b5",
      "position": 4,
      "componentType": "TextButton",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

## Buttons with an icon

The same four styles, each with an icon before its text.

:::block{#bx6d4}
{
  "@type": "ItemList",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "q57gf",
      "position": 1,
      "componentType": "FilledButton",
      "icon": "favorite",
      "item": {
        "@type": "Thing",
        "name": "Filled",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "sppwn",
      "position": 2,
      "componentType": "FilledTonalButton",
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Tonal",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "qxoik",
      "position": 3,
      "componentType": "OutlinedButton",
      "icon": "calendar_today",
      "item": {
        "@type": "Thing",
        "name": "Outlined",
        "url": "#"
      },
      "to": "page"
    },
    {
      "@type": "ListItem",
      "@id": "t2vyd",
      "position": 4,
      "componentType": "TextButton",
      "icon": "menu_book",
      "item": {
        "@type": "Thing",
        "name": "Text",
        "url": "#"
      },
      "to": "page"
    }
  ]
}
:::

## An action button with a menu

An action button with two to six actions is a round button in the corner that opens a menu, like **Contact us** on this page.

## A button that copies a text

Press it, and the code is on the clipboard.

:::block{#su37k}
{
  "@type": "ItemList",
  "componentType": "FilledButton",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "c7w2k",
      "position": 1,
      "componentType": "FilledButton",
      "item": {
        "@type": "Thing",
        "name": "Copy WINTER10"
      },
      "copyText": "WINTER10"
    }
  ]
}
:::
