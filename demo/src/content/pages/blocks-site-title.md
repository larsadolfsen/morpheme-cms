---
id: s5ogo
title: "Site title"
description: "The logo, name, and subtitle of the site, shown live."
path: "/blocks/site-title/"
seoTitle: "Site title | Morpheme"
seoDescription: "The logo, name, and subtitle of the site, shown live."
---

# Site title

A special block for the header: the logo, name, and subtitle, linked to the home page.

[All blocks](/blocks/)


## Logo, name, and subtitle

:::block{#fqmcr}
{
  "@type": "WebPageElement",
  "componentType": "SiteTitle"
}
:::

## Without the subtitle

:::block{#ia91g}
{
  "@type": "WebPageElement",
  "componentType": "SiteTitle",
  "showSubtitle": false
}
:::

## Logo only

:::block{#hqkze}
{
  "@type": "WebPageElement",
  "componentType": "SiteTitle",
  "showName": false,
  "showSubtitle": false
}
:::
