# Decisions

Morpheme follows schema.org for data, Material 3 for everything a person sees, and Google's Modern Web Guidance for code, and this page lists the decisions that apply them.

```block
"@type": ItemList
componentType: FilledCard
itemListElement:
  - "@type": ListItem
    position: 1
    name: Fast
    description: Static pages served from the edge.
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
- The notice is not a component. It's shown across the site, so it becomes its own page under Globals in the editor, beside the header and the footer.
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
- A site stores its content in git or in a database, never both. Git suits smaller sites, and a database suits larger ones.
- The data model is the same in both. Each page, post, and block is one JSON document with the same fields, as a file in git or as a row in the database.
- Both are Astro sites, and their content collections check the data with the same schema. Git uses Astro's file loader, and a database uses a loader for the database.
- A git site is built as static files.
- A database site renders each page on demand and caches it at Cloudflare's edge. Saving a page clears only that page from the cache, so a change shows within seconds without rebuilding the site.
- Each block is stored as its own JSON file or row, in a `blocks` collection. A page's Markdown only calls it by name.
- What visitors create, like the cookie banner's consent log, stays in a database on every site.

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
- No database storage exists yet. Content is in git, and blocks are stored inside the page's Markdown as `data-props` (`demo/src/content/pages/blocks-cards.md`).
