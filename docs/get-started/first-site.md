# Your first site

Morpheme is a CMS for websites that is faster, safer and simpler than WordPress, built for the people who write with it and for the AI that builds with it.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/larsadolfsen/morpheme-cms/tree/main/starter)

The button copies the starter into a new GitHub repository and deploys it to Cloudflare Workers. The repository holds the site's code. The content is in the site's database.

## How it works

- A site is made from the starter: an Astro project that uses the `@morphemecms/cms` package for the editor, the base theme and the site's Worker.
- A site's content is one SQLite database: D1 on Cloudflare. Each page, post, block, global and media record is one row. Images and videos are in the host's file storage, like R2. See [Data](../develop/data.md).
- Every page is rendered on demand and cached at the edge. Saving a page clears only that page from the cache, so a change shows within seconds.
- The editor runs at `/editor/` on the site. A proven sign-in provider handles sign-in. Morpheme has its own accounts and roles, and never its own passwords.
- Content uses schema.org names, and the site publishes it as schema.org JSON-LD. See [Data model](../foundations/data-model.md).
- Every component reads the same design tokens. A theme changes the look by filling them. See [Themes](../develop/themes.md).
- Apps add blocks, settings, pages and editor parts to a site. See [Apps](../develop/apps.md).

## Read more

- [Data](../develop/data.md): where content is stored, and how a site reads and saves it.
- [Data model](../foundations/data-model.md): every field, type and block that's stored.
- [Collections](../develop/collections.md): one block for every list of items.
- [Themes](../develop/themes.md): how a theme sets the look.
- [Design tokens](../foundations/design-tokens.md): the names every theme fills.
- [Accessibility](../foundations/accessibility.md): what the base theme guarantees.
- [Content design](../foundations/content-design.md): the interface's language and texts.
- [Schema.org](https://schema.org): the vocabulary behind the content names and the JSON-LD.
- [Material Design 3](https://m3.material.io): the design system every component follows.

## Notes

- Today a site's content is Markdown and JSON files in its repository, the site is built as static files, you sign in with GitHub, and each save is one commit (`starter/README.md`, `starter/wrangler.jsonc`). The database, rendering on demand and the sign-in provider aren't built yet.
- Which sign-in provider works on every cloud is still open.
