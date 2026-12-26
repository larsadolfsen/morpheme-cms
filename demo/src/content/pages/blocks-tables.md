---
id: vvdxn
title: "Tables"
description: "Tables, shown live."
path: "/blocks/tables/"
seoTitle: "Tables | Morpheme"
seoDescription: "Tables, shown live."
---

# Tables

Drawn by a table inside a Card: the Table block and the Cookie list block.

[All blocks](/blocks/)


## Table with a header row

Rows and columns of text, with a header row on top, or none, and a tinted background on every second row if you like. A column of numbers is aligned right. On a narrow screen the table scrolls sideways.

:::block{#i9z2o}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "wwjju",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Free",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "iwtru",
            "name": "Pages",
            "value": 10
          },
          {
            "@type": "PropertyValue",
            "@id": "xfg22",
            "name": "Editors",
            "value": 1
          },
          {
            "@type": "PropertyValue",
            "@id": "uo9i4",
            "name": "Support",
            "value": "Community"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "z5z7p",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Standard",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "o2i9f",
            "name": "Pages",
            "value": 100
          },
          {
            "@type": "PropertyValue",
            "@id": "mp425",
            "name": "Editors",
            "value": 5
          },
          {
            "@type": "PropertyValue",
            "@id": "ziqdu",
            "name": "Support",
            "value": "Email"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "swnp2",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Plus",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "xt58b",
            "name": "Pages",
            "value": "Unlimited"
          },
          {
            "@type": "PropertyValue",
            "@id": "dpd9z",
            "name": "Editors",
            "value": 25
          },
          {
            "@type": "PropertyValue",
            "@id": "vdjfx",
            "name": "Support",
            "value": "Phone and email"
          }
        ]
      }
    }
  ],
  "firstColumnHeader": "Plan"
}
:::

## Table with striped rows and no header

:::block{#whrsw}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ngq4t",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Monday to Friday",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "thp4y",
            "value": "9 am to 5 pm"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "yyekf",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Saturday",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "yn8g9",
            "value": "10 am to 2 pm"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "sa7cv",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Sunday",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "ge9wc",
            "value": "Closed"
          }
        ]
      }
    },
    {
      "@type": "ListItem",
      "@id": "gn6hi",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Holidays",
        "additionalProperty": [
          {
            "@type": "PropertyValue",
            "@id": "mm2ld",
            "value": "Closed"
          }
        ]
      }
    }
  ],
  "striped": true
}
:::

## Cookie list

The cookies your site sets are read from the site itself. The privacy policy has one too.

:::block{#tl3g6}
{
  "@type": "WebPageElement",
  "componentType": "CookieList"
}
:::
