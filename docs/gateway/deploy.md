# Deploy contract

New code and new content reach visitors through one contract, on any host

## The deploy contract

What visitors get changes only through the deploy contract: new code, like an app or a theme, and new content. Morpheme defines its operations, and an app for each host fills them in:

| Operation | Does |
| :--- | :--- |
| `preview` | Deploys the site's code with a change, like a new app or theme, to a preview, and returns the preview's address |
| `publish` | Makes a preview the live site |
| `discard` | Removes a preview that wasn't published |
| `update` | Takes the `@id` of every document whose live version changed, makes the change show, and returns `live` or `building` |

- **Only for code:** `preview`, `publish`, and `discard` are for a change to the site's code. Content, settings, colors, and token values are saved through the gateway's storage contract and never deployed. A draft of a page is previewed on the site itself, for a signed-in writer
- **Live changes:** when a publish, an unpublish, an archive, a restore, a delete, or a restored backup changes what's live, the gateway calls `update` with every `@id` it changed, also of a document that's no longer public. The host's app decides what to build and how, and nothing else in the CMS builds or clears pages
- **Live or building:** `live` means the change is live, and how soon visitors see it depends on the provider. `building` means it shows when the host's build is done, like after a commit by the GitHub provider
- **Who deploys code:** the editor when you install or remove an app, and the MCP server's `save_app` and `save_theme`. None of them knows the host
- **An app's checks:** `preview` checks every installed app against the app contract, on every change to the site's code: a first install, an app's update, a change to the site's own app, and an update of Morpheme itself. The same checks run in `npm run check` and in the Appstore when an author publishes a version
- **A failed deploy:** when the code doesn't build or the host refuses it, `preview` says why, and the live site stays as it was
- **Who sees a failure:** whoever made the change. An Admin sees the reason in the editor, an assistant gets it in `save_app`'s result, a developer sees it in the deploy's output, and the Appstore refuses an author's version with the reason. When a Morpheme update no longer fits an installed app, the site keeps running the old version
- **Who may publish:** a person with the `apps` permission. A preview never changes the live site
- **Hosts:** a host app fills in the deploy contract. Running Morpheme on another host means choosing a [database and a file storage](storage.md) that work there, and installing the app that fills in the deploy contract for it, and nothing else
- **Choosing the host:** the site's `src/site/config.ts` names it and its settings, like `deploy: { provider: 'cloudflare', pages: 'cached' }`, next to its storage services. The CMS's own server side calls the gateway, and only the host's app knows how that host builds and publishes

### Cached or HTML

The Cloudflare host app has one setting, `pages`, for how a page reaches a visitor:

| `pages` | A page | A change to one page | A change to a global, like the header or the colors |
| :--- | :--- | :--- | :--- |
| `'cached'`, the default | Drawn on its first visit, then kept at the edge | Clears the kept copies of the pages that show it | Clears every kept copy |
| `'html'` | Built as HTML before anyone visits | Builds that page and the pages that show it | Builds every page, and `update` returns `building` |

- **Waiting:** with `'cached'`, a visitor who finds no kept copy waits while the page is drawn
- **GitHub provider:** a save is a commit that the host builds, so a page is built whatever the setting

### Rendering pages on a host

With `pages: 'cached'`, a page is drawn when it's first asked for, so the host app also brings what renders it. On Cloudflare, the Cloudflare host app brings Astro's Cloudflare adapter, and the site's own configuration never names an adapter. Another host app brings that host's adapter the same way.

- **The Worker answers first:** the CMS's Worker is the site's entry. Its permissions, secrets, logging, and rate limits apply to every request before Astro sees it. A request for a file in the build is served from the build, and any other address goes to Astro's handler, which renders the page from the database
- **Files stay files:** the build writes the site's static files to `dist/`, and the server code beside it to `dist-server/`, which holds the Worker's generated configuration. Anything that reads `dist/` today reads the same files
- **Deploying:** the site's `wrangler.jsonc` names the Worker in `src/worker.js`. The build writes a redirect to the generated configuration in `dist-server/wrangler.json`, so `wrangler deploy` and the host's build deploy it with no flag. The preview and publish operations of the deploy contract do the same for the host
- **Building:** the host's build setting runs `npx morpheme ci-build`, because the Worker's configuration is generated and its `build` line is not read. On Cloudflare, you set the Build command once in the site's build settings, and leave the Deploy command as `npx wrangler deploy`. The site's `predeploy` script runs the same build for a deploy by hand
- **Pages from the database:** on a site with a database, the front page, the blog and its tag pages, every page and post, the 404 page, the RSS feed, the search index, and the content sitemap are drawn when they're asked for. Each reads the published rows, and a content file fills any address that no page or post row holds. A row that isn't published shows nothing at its address, but the front page, the blog page, and the 404 page keep their file. A draft, an unpublished edit, and a private document never show. An address with no page answers 404, or redirects when a page has moved from it. A page's `text` is drawn as sanitised Markdown with its blocks. A `WebPage` row drawn at its own address takes the site's name for its title and `inLanguage` for its `lang` from the `site` row, read through its own live collection
- **Cache:** a page from the database is kept in the host's cache for an hour (`PAGE_MAX_AGE`) and tagged with the rows it reads, the addresses it looks up, its own address, and one tag for all pages. A page that lists or queries pages or posts also carries a tag that every publish, unpublish, archive and restore clears. `update` clears the tags of the `@id`s it gets and of the current, published, and previous addresses of the pages and posts among them, and a global with a fixed `@id` (the site, the business, the footer) clears every page. A page that reads more than 900 rows and addresses is cleared by every change. Only a found, published page carries cache headers; every other response is `no-store`. When clearing fails, the publish still stands. The gateway [tries again each minute](../data/reading-and-saving.md#clearing-the-cache), so a page is out of date for about a minute, and for an hour at most
- **No bindings of its own:** the adapter adds no storage, session, or image binding, because every binding belongs to a contract. Sessions and the adapter's image transforms are off
- **Secrets:** `compatibility_flags` in the site's `wrangler.jsonc` holds `nodejs_compat_do_not_populate_process_env`, so no code reads a secret from `process.env`, and `disallow_eval_during_startup`, so no code is built from text when the Worker starts. The starter has both, and the check fails on a site whose apps have server code without them
- **The database binding:** the site's database is a D1 binding the storage provider names, which the Worker and the live loader share
- **Pinned version:** the host app pins the adapter's version, because a new major version of the adapter can change how the site is configured and deployed

Two rules for a site's own live collections:

- **Read the binding inside the loader:** `src/live.config.ts` runs in Node while Astro builds and generates types, and in the Worker when a page renders. Read the database binding when the loader is called, never at the top of the file, where it doesn't exist yet
- **Name it differently:** a live collection can't share a name with a content collection. Use a name like `webpages`, not `pages`

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
