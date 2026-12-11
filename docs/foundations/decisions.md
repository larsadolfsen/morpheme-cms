# Decisions

Morpheme follows schema.org for data, Material 3 for everything a person sees, and Google's Modern Web Guidance for code, and this page lists the decisions that apply them.

A `FilledCard` block with 1 entry, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b1f3",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge."
      }
    }
  ]
}
```

## Sources

| Area | Source |
| :--- | :--- |
| Data: content, component data and stored fields | [schema.org](https://schema.org) |
| CSS and what a person sees | [Material 3](https://m3.material.io) |
| Code: HTML, CSS and client-side JavaScript | Google's Modern Web Guidance |

## What these pages describe

- Every Material 3 component, style and layout, and how Morpheme implements each one.
- The data model as schema.org describes it. Where the code still stores other names, the page says so in a note at the bottom.
- Only features that Material 3 or Morpheme has. Nothing is invented. There is no Expressive list page, because Material 3 doesn't offer the Expressive list on the web.
- Price cards and testimonials are not Material 3 components. Each becomes an app, so the CMS has no pages for them.
- The notice is not a block. It's shown across the site, so it becomes its own page under Globals in the editor, beside the header and the footer. A [banner](../components/banner/overview.md) shows it.
- Material 3 has no footer and no banner. Morpheme's own Footer and Banner are built only from Material 3 parts. The owner approved both names on 2026-12-11.
- Every Material 3 component the site or the editor draws has a page under Components. Segmented buttons don't, because the theme doesn't build them: Material 3 Expressive no longer recommends them and points to the connected button group.
- Promotions are shown across the site too, so they move from Content to Globals.
- A grid is a layout in Material 3, not a component, so it is described under layouts.

## Data model

- Every block is a list of data: a schema.org `ItemList`, with its items in `itemListElement`.
- An item is a `ListItem`, or a more specific schema.org type when its content is one, for example `Question` for a question with its answer, `HowToStep` for a step or `Product` for something for sale. The type follows what the content is, never the component that shows it.
- `componentType` says which Material 3 component and variant shows the block. Its value is Material 3's name for the variant, written as a schema.org type name: `FilledCard`, `OutlinedCard`, `HeroCarousel`, `SegmentedList`.
- Changing `componentType` never changes or drops data.
- The variant that the code stores as an empty value is called outlined in `componentType`, for example `OutlinedCard`.
- A variant can have its own component in the code because people use it differently, for example the standard list and the segmented list. It is still a variant of the same component, with one value of `componentType` and one page.
- The schema.org JSON-LD that a site publishes leaves out `componentType`, because it says how the block looks, not what the content is.

## Deviations from schema.org

schema.org has no term for how a list looks. Morpheme adds two fields of its own, named in schema.org's pattern:

| Field | Value |
| :--- | :--- |
| `componentType` | Material 3's name for the component and variant that shows a block. |
| `icon` | The name of a Material Symbols icon. |

## Storage

- Morpheme must be a true alternative to WordPress, for small and large sites alike.
- Morpheme runs on more clouds than Cloudflare, like Firebase, Azure, and AWS.
- Every site renders each page on demand and caches it at the edge. Saving a page clears only that page from the cache, so a change shows within seconds without rebuilding the site. There's one way to render, on every site.
- Each block is a document of its own, in a `blocks` collection. A page's Markdown only calls it by name.
- Morpheme has its own accounts and roles. A proven provider handles sign-in, never Morpheme's own passwords.
- What visitors create, like the cookie banner's consent log, stays in a database.
- A site's content is one SQLite database: D1 on Cloudflare, a `.sqlite` file on a server or a developer's computer, and a hosted SQLite on clouds without a disk. Each page, post, and block is a row, with the same fields as in the data model.
- Images and videos are in the host's file storage, like R2 or S3, never in the database. The database holds their address, size, and alt text.
- The site doesn't depend on where its content is stored. Morpheme has one storage interface, and each service, like D1, a SQLite file, Turso, R2, or S3, implements it. That implementation is the only code that knows its service.
- A site chooses a service for its content and one for its media, independently, like Turso for content and S3 for media.
- The interface reads, saves, lists, and deletes entries, and uploads, deletes, and lists media. It gives each media file as an address the browser fetches directly from storage or its CDN. Only a service without public addresses serves media through the site, inside its implementation of the interface.
- The site, themes, and apps read content through Astro's live content collections, with `getLiveCollection()` and `getLiveEntry()`. One live loader serves every service, through the storage interface.
- The storage interface handles every read and every save of content and media, wherever the site is hosted. Nothing reaches a service directly.
- The editor, the MCP server, and apps save through the storage interface, because Astro only reads. A save writes the entry and its summary in one transaction, and clears the page from the cache.
- Adding a service means implementing the storage interface for it, and nothing else.
- The name is the storage interface, as the owner decided on 2026-12-11. A service's code is its implementation of the storage interface, never an adapter. In Astro, adapter already means a site's hosting target, like `@astrojs/cloudflare`.
- Images are resized when they're uploaded or by the host's image service, because Astro can't resize them when a page is requested.

## Names

- Components, variants and CSS classes use Material 3's names.
- Tokens use Material 3's token names with only the prefix changed:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-sys-color-primary` |
| `md.comp.elevated-card.container.color` | `--mo-comp-elevated-card-container-color` |

## Notes

- `foundations/design-tokens.md` still names tokens without `sys` and `comp`, for example `--mo-color-primary`. The decision above replaces that. A later change updates that page and `.claude/skills/material-3/SKILL.md`.
- The code still has the notice as a block (`src/standard/notice/`) and promotions under Content (`defaults/editor.ts:158`). A later change moves both to Globals.
- Being explored, not decided: git as an optional backup, which sign-in provider works on every cloud, which hosted SQLite serves AWS, Azure, and Firebase, and D1's size and read limits on the free plan
- Today content is in git, the site is built as static files, sign-in is through GitHub, and blocks are stored inside the page's Markdown as `data-props` (`demo/src/content/pages/blocks-cards.md`)
- Live content collections were added in Astro 6.0 and aren't behind an experimental flag in Astro 7.4.8. Read Astro's Content Loader API reference before building the first live loader

## Open questions

These aren't decided yet:

- Which data model is right where the owner's `CLAUDE.md` and these pages disagree. `CLAUDE.md` says a block's look is `view`, that `Thing` is never used directly, and that references are names and paths, like `"author": "lars"`. These pages use `componentType`, an `item` whose `@type` can be `Thing`, and references by `@id`, like `"author": { "@id": "u5n2" }`.
- The name of the image tile (`theme/ui/ImageTile.tsx`). Material 3 has no image tile, and the name isn't in `scripts/m3-names.ours.mjs`, so it has no component page yet.
