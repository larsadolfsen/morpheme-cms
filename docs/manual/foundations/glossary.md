# Glossary

The CMS's own words. Material 3's words are on [m3.material.io/foundations/glossary](https://m3.material.io/foundations/glossary).

| Word | Meaning |
| :--- | :--- |
| **Site** | One website built with @morphemecms/cms: its content, theme, apps and settings. The CMS serves thousands of them. |
| **Editor** | The admin interface at `/editor/`, built from `src/` and `pages/`. It uses the site's theme. |
| **Page** and **post** | A page is a piece of content with an address; a post is a blog post. Both have status `Draft` or `Published`. |
| **Section** | A run of a page's text from a marker (a colour, an image, a width) before its `H1` or `H2` to the next `H1`, `H2` or the end. Its colour is surface, Primary, Secondary or Tertiary (`mo-text-section`, `lib/text-sections.mjs`). |
| **Block** | A piece a writer inserts in a page. The standard blocks are `buttons`, `cards`, `carousel`, `cookies`, `expand`, `imagegrid`, `list`, `notice`, `posts`, `pricecards`, `steps`, `table`, `testimonials` and `video`. An app brings its own blocks, never a new standard one. Contract in `src/standard/<type>/`, look in `theme/blocks/<type>/`. [CLAUDE.md, *The standard blocks*] |
| **Part** | A piece of a theme a theme can style: Material's UI components (`theme/ui/`) and the site frame (header, drawer, footer). The list is `THEME_PARTS` in `site/themeParts.mjs`. |
| **Component** | One of Material 3's components, drawn by a theme part with its own class `mo-<component>` and tokens `--mo-comp-<component>-*`. |
| **Token** | A named custom property: `--mo-ref-*`, `--mo-sys-*` or `--mo-comp-*`. See [design-tokens](design-tokens.md). |
| **Theme** | The look of a site: tokens, parts, blocks' looks and layouts. Material is the one parent theme; a theme names its parent. |
| **App** | An addition that gives a site more: blocks, widgets, hooks, settings. It runs its build code in a sandbox and its styles are scoped. |
| **Contract** | The set of rules between the CMS and a theme or an app, versioned by `THEME_API`, `APP_API` and `ICON_PACK_API` in `lib/contracts.mjs`. A theme or app declares the version it is written to. |
| **Files** | The editor's list of what is uploaded to the site: images, PDFs, videos and zip files, with search, filters and details (`src/Media.tsx`). |
| **Preview** | The site's own build of a pull request on Cloudflare. The demo's editor opens without sign-in. |
| **Demo** | A made-up site the CMS is developed with (`demo/`). No rule is measured on it. |
| **Starter** | What a new site starts with (`starter/`). |

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/glossary · MWG: none · Every site: these words mean the same on every site; a site's own names for its content are its own.
