---
id: vfeoh
title: "Item types"
description: "One list, shown as cards, as a list, and as a table, each entry showing what its type adds."
path: "/blocks/item-types/"
seoTitle: "Item types | Morpheme"
seoDescription: "One list, shown as cards, as a list, and as a table."
---

# Item types

A Product shows its price, an Event its time and place, a BlogPosting its date and author, and a Thing only the base.

[All blocks](/blocks/)

## Cards

:::block{#hyvv6}
{
  "@type": "ItemList",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "q1auz",
      "position": 1,
      "item": {
        "@type": "Product",
        "offers": {
          "price": 9,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        },
        "name": "Basic",
        "description": "One site and a free domain."
      }
    },
    {
      "@type": "ListItem",
      "@id": "e411o",
      "position": 2,
      "item": {
        "@type": "Event",
        "startDate": "2026-12-18T18:00",
        "location": {
          "@type": "Place",
          "name": "Town hall"
        },
        "name": "Open day",
        "description": "Meet the team."
      }
    },
    {
      "@type": "ListItem",
      "@id": "agnsg",
      "position": 3,
      "item": {
        "@type": "BlogPosting",
        "datePublished": "2026-12-01",
        "author": {
          "@type": "Person",
          "name": "Sam"
        },
        "name": "What is new",
        "description": "The latest release."
      }
    },
    {
      "@type": "ListItem",
      "@id": "j7alj",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Plain entry",
        "description": "A Thing shows only the base."
      }
    }
  ]
}
:::

## List

:::block{#p8eue}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "ro8jq",
      "position": 1,
      "item": {
        "@type": "Product",
        "offers": {
          "price": 9,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        },
        "name": "Basic",
        "description": "One site and a free domain."
      }
    },
    {
      "@type": "ListItem",
      "@id": "lytya",
      "position": 2,
      "item": {
        "@type": "Event",
        "startDate": "2026-12-18T18:00",
        "location": {
          "@type": "Place",
          "name": "Town hall"
        },
        "name": "Open day",
        "description": "Meet the team."
      }
    },
    {
      "@type": "ListItem",
      "@id": "v3mzu",
      "position": 3,
      "item": {
        "@type": "BlogPosting",
        "datePublished": "2026-12-01",
        "author": {
          "@type": "Person",
          "name": "Sam"
        },
        "name": "What is new",
        "description": "The latest release."
      }
    },
    {
      "@type": "ListItem",
      "@id": "nn0jg",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Plain entry",
        "description": "A Thing shows only the base."
      }
    }
  ]
}
:::

## Table

:::block{#b8ag0}
{
  "@type": "ItemList",
  "componentType": "DataTable",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "v3s2t",
      "position": 1,
      "item": {
        "@type": "Product",
        "offers": {
          "price": 9,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        },
        "name": "Basic",
        "additionalProperty": []
      }
    },
    {
      "@type": "ListItem",
      "@id": "pz1sn",
      "position": 2,
      "item": {
        "@type": "Event",
        "startDate": "2026-12-18T18:00",
        "location": {
          "@type": "Place",
          "name": "Town hall"
        },
        "name": "Open day",
        "additionalProperty": []
      }
    },
    {
      "@type": "ListItem",
      "@id": "cuaal",
      "position": 3,
      "item": {
        "@type": "BlogPosting",
        "datePublished": "2026-12-01",
        "author": {
          "@type": "Person",
          "name": "Sam"
        },
        "name": "What is new",
        "additionalProperty": []
      }
    },
    {
      "@type": "ListItem",
      "@id": "enry7",
      "position": 4,
      "item": {
        "@type": "Thing",
        "name": "Plain entry",
        "additionalProperty": []
      }
    }
  ]
}
:::
