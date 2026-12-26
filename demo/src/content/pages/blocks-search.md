---
id: pfttl
title: "Search"
description: "A search button, shown live."
path: "/blocks/search/"
seoTitle: "Search | Morpheme"
seoDescription: "A search button, shown live."
---

# Search

A special block: it opens the site's search, and the header holds it too.

[All blocks](/blocks/)


## Search

A search icon button. It opens a search view where a visitor types and sees the matching pages.

:::block{#gsh3s}
{
  "@type": "SearchAction",
  "componentType": "SearchBar",
  "name": "Search the site",
  "target": "/search/?q={q}",
  "query-input": "required name=q"
}
:::
