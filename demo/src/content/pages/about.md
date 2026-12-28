---
id: xo1hl
title: "About Morpheme"
description: "What Morpheme is built on, and why your site stays fast and safe."
seoTitle: "About Morpheme"
seoDescription: "Morpheme is a free, open-source website editor built on Astro, Cloudflare and GitHub. Here’s how it saves your work and keeps your site fast."
---

# About Morpheme

Morpheme is a website editor for sites built with [Astro](https://astro.build) and hosted on [Cloudflare](https://www.cloudflare.com). It’s free and open source under the MIT license.

![The Earth seen from space, with clouds over the ocean](/images/uploads/2026/10/earth-from-space.webp)

<p class="mo-typescale-label-medium">Under the hood</p>

## Three proven parts

:::block{#ojscr}
{
  "@type": "ItemList",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "dyh8q",
      "position": 1,
      "icon": "auto_stories",
      "item": {
        "@type": "Thing",
        "name": "GitHub",
        "description": "Your content lives as plain files in your own repository. Every save is one commit."
      }
    },
    {
      "@type": "ListItem",
      "@id": "d1kem",
      "position": 2,
      "icon": "lightbulb",
      "item": {
        "@type": "Thing",
        "name": "Astro",
        "description": "Your site is built ahead of time into finished pages that open instantly."
      }
    },
    {
      "@type": "ListItem",
      "@id": "rkll5",
      "position": 3,
      "icon": "support",
      "item": {
        "@type": "Thing",
        "name": "Cloudflare",
        "description": "Pages are served from a location near each visitor, and sign-in runs on Cloudflare Workers."
      }
    }
  ]
}
:::

<p class="mo-typescale-label-medium">Step by step</p>

## How saving works

When you tap Save, the editor first checks the page. If something’s missing, it tells you what and highlights the field until it’s fixed. Then your change is saved to GitHub, Cloudflare rebuilds your site, and you get a notification when it’s live.

Every save is listed under History, and deleted photos can be restored from Deleted files.

Fast and safe

**Built in, not bolted on**

- [x] Photos are resized for every screen
- [x] Every page has a Content Security Policy, so only its own scripts run
- [x] Your sign-in is a cookie only your site’s server can read
- [x] No tracking or ad cookies before a visitor says yes
