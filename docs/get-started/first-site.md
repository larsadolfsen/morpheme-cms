# Your first site

Morpheme is a CMS for websites that is faster, safer and simpler than WordPress, built for the people who write with it and for the AI that builds with it.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/larsadolfsen/morpheme-cms/tree/main/starter)

The button copies the starter into a new GitHub repository and deploys it to Cloudflare Workers.

## How it works

- A site is a GitHub repository made from the starter. Its content is plain files: Markdown for pages, posts and products, JSON for the rest.
- The site builds to static HTML and runs on Cloudflare Workers.
- The editor runs at `/editor/` on the site. You sign in with GitHub, and each save is one commit.
- Content uses schema.org names, and every page carries schema.org JSON-LD. See [Data](../develop/data.md).
- Every component follows Material 3. A theme changes the look by filling the same design tokens. See [Themes](../develop/themes.md).
- Apps add blocks, settings, lists and pages to a site. See [Apps](../develop/apps.md).

## Read more

- [Data](../develop/data.md): how content is stored.
- [Collections](../develop/collections.md): one block for every list of items.
- [Themes](../develop/themes.md): how a theme sets the look.
- [Design tokens](../foundations/design-tokens.md): the names every theme fills.
- [Accessibility](../foundations/accessibility.md): what the base theme guarantees.
- [Content design](../foundations/content-design.md): the interface's language and texts.
- [Schema.org](https://schema.org): the vocabulary behind the content names and the JSON-LD.
- [Material Design 3](https://m3.material.io): the design system every component follows.
