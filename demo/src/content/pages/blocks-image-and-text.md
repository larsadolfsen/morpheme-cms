---
id: qevkz
title: "Image and text"
description: "Image and text, shown live."
path: "/blocks/image-and-text/"
seoTitle: "Image and text | Morpheme"
seoDescription: "Image and text, shown live."
---

# Image and text

Drawn by the Card component as a plain card: the Image and text block.

[All blocks](/blocks/)

## Image on the left

A new block has one entry, with its image on the left. In a narrow window the image is on top.

:::block{#lyrra}
{
  "@type": "ItemList",
  "componentType": "PlainCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t7a2k",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Baked every morning",
        "description": "We start at four, so the bread is warm when you come in. The image shows in full, and the text sits beside it without a frame or a background.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    }
  ],
  "mediaPlacement": "Leading"
}
:::

## Image on the right, with a link text

With a link text, only the link opens the page.

:::block{#ggaj1}
{
  "@type": "ItemList",
  "componentType": "PlainCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t7b2k",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "The link opens the page",
        "disambiguatingDescription": "With a link text",
        "description": "This entry has a page to open, and its link text says so.",
        "url": "/blocks/cards/photo/",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    }
  ],
  "mediaPlacement": "Trailing",
  "moreText": "See the photo"
}
:::

## Three across, image on top

Each entry takes a third of the page in a large window. Without a link text, the whole entry is the link.

:::block{#rurhp}
{
  "@type": "ItemList",
  "componentType": "PlainCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t7c2k",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "The whole entry is a link",
        "description": "It opens the page with the same photo.",
        "url": "/blocks/cards/photo/",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/earth-from-space.webp",
          "description": "Clouds over the Earth seen from a spacecraft"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "t7c3k",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Only an image and text",
        "description": "This entry has no page to open.",
        "image": {
          "@type": "ImageObject",
          "contentUrl": "/images/uploads/2026/10/andromeda.webp",
          "description": "The Andromeda galaxy among thousands of stars"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "t7c4k",
      "position": 3,
      "item": {
        "@type": "Thing",
        "name": "Without an image",
        "description": "The text stands alone."
      }
    }
  ],
  "columnSpan": 4
}
:::
