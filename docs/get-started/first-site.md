# Your first site

Morpheme is a CMS for websites that is faster, safer and simpler than WordPress, built for the people who write with it and for the AI that builds with it

Before you deploy, add [R2](https://developers.cloudflare.com/r2/get-started/), Cloudflare's file storage, to your Cloudflare account. Cloudflare asks for a payment card or PayPal, also when your site stays within the free monthly usage. The first deploy then creates the place where the site keeps its images and videos.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/larsadolfsen/morpheme-cms/tree/main/starter)

The button copies the starter into a new GitHub repository and deploys it to Cloudflare Workers. The repository holds your site's code, and the site's database holds its content. Database sites on Cloudflare need [Workers Paid](https://developers.cloudflare.com/workers/platform/pricing/), at least $5 a month.

## How it works

- **Starter:** every site is made from the starter, an Astro project that uses the `@morphemecms/cms` package for the editor, the base theme and the site's Worker
- **Content:** a site's content is one SQLite database, D1 on Cloudflare, with one row for each page, post, block, global and media record. Images and videos live in the host's file storage, like R2. See [Data](../data/overview.md)
- **Pages:** a page is rendered on its first visit and cached at the edge. Publishing clears the cached pages that show the change, so it shows within seconds. Your host can also [build pages as HTML](../gateway/deploy.md#cached-or-html)
- **Editor:** the editor runs at `/editor/` on the site. A proven sign-in provider handles sign-in, through the [auth contract](../gateway/auth.md#the-auth-contract), and Morpheme has its own accounts and roles but never its own passwords
- **Names:** content uses schema.org names, and the site publishes it as schema.org JSON-LD. See [Data model](../data/overview.md)
- **Look:** every component reads the same design tokens, and a theme changes the look by filling them. See [Themes](../develop/themes.md)
- **Apps:** an app adds blocks, settings, pages and editor parts to a site. See [Apps](../apps/overview.md)

## Read more

- [Data](../data/overview.md), for where content is stored and how a site reads and saves it
- [Data model](../data/overview.md), for every field, type and block that's stored
- [Blocks](../develop/blocks.md), for the kinds of blocks and how to make one
- [Themes](../develop/themes.md), for how a theme sets the look
- [Design tokens](../foundations/design-tokens.md), for the names every theme fills
- [Accessibility](../foundations/accessibility.md), for what the base theme guarantees
- [Content design](../foundations/content-design.md), for the interface's language and texts
- [Schema.org](https://schema.org), for the vocabulary behind the content names and the JSON-LD
- [Material Design 3](https://m3.material.io), for the design system every component follows

## What's missing

- How to start a site on a host other than Cloudflare, like a server, Firebase, Azure, or AWS.

## Open questions

None.
