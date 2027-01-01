# Deploy contract

New code and new content reach visitors through one contract, on any host

This site runs on Cloudflare and builds its pages as HTML, named in `src/site/config.ts`:

```ts
deploy: { provider: 'cloudflare', pages: 'html' },
```

## The deploy contract

What visitors get changes only through the deploy contract, a fixed set of operations. It carries new code, like an app or a theme, and new content. Morpheme defines the operations, and an app for each host fills them in:

| Operation | Does |
| :--- | :--- |
| `preview` | Deploys the site's code with a change, like a new app or theme, to a preview, and returns the preview's address |
| `publish` | Makes a preview the live site |
| `discard` | Removes a preview that wasn't published |
| `update` | Takes the `@id` of every document whose live version changed, makes the change show, and returns `live` or `building` |

### New code

`preview`, `publish`, and `discard` are only for a change to the site's code.

- **Not for content:** content, settings, colors, and token values are saved through the gateway's storage contract and never deployed. A signed-in writer previews a page's draft on the site itself
- **Who deploys:** the editor, when you install or remove an app, and the MCP server's `save_app` and `save_theme`. None of them knows the host
- **Who may publish:** a person with the `apps` permission. A preview never changes the live site
- **What `preview` checks:** every installed app against the app contract, on every change to the site's code: a first install, an app's update, a change to the site's own app, and an update of Morpheme itself. The same checks run in `npm run check`, and in the Appstore when an author publishes a version
- **When a deploy fails:** the code doesn't build, or the host refuses it. `preview` says why, and the live site stays as it was
- **Who sees why:** whoever made the change:
  - an Admin sees the reason in the editor
  - an assistant gets it in `save_app`'s result
  - a developer sees it in the deploy's output
  - an author gets it from the Appstore, which refuses the version
- **When a Morpheme update no longer fits an installed app:** the site keeps running the old version

### New content

`update` makes changed content show.

- **When:** a publish, an unpublish, an archive, a restore, a delete, or a restored backup changes what's live. The gateway then calls `update` with every `@id` it changed, also of a document that's no longer public
- **The host's app decides:** it chooses what to build and how. Nothing else in the CMS builds or clears pages
- **`live`:** the change is live. How soon visitors see it depends on the provider, the service behind the contract
- **`building`:** the change shows when the host's build is done, like after a commit by the GitHub provider

### Hosts

- **Choose one:** `deploy` in the site's `src/site/config.ts` names the host and its settings, next to the storage services
- **Use another:** choose a [database and a file storage](storage.md) that work there, and install the app that fills in the deploy contract for it, and nothing else
- **Only the host's app knows the host:** the CMS's own server side calls the gateway, and the app knows how that host builds and publishes

### Cached or HTML

The Cloudflare host app has one setting, `pages`, for how a page reaches a visitor:

| `pages` | A page | A change to one page | A change to a global, like the header or the colors |
| :--- | :--- | :--- | :--- |
| `'cached'` | Drawn on its first visit, then kept at the edge, close to visitors | Clears the kept copies of the pages that show it | Clears every kept copy |
| `'html'`, the default | Built as HTML before anyone visits | Builds that page and the pages that show it, and `update` returns `building` | Builds every page, and `update` returns `building` |

- **Which to choose:** `'html'` works on Cloudflare's free plan, because a visit runs no code to draw a page. `'cached'` shows a change within seconds, without a build, and needs Workers Paid
- **Waiting:** with `'cached'`, a visitor who finds no kept copy waits while the page is drawn
- **GitHub provider:** a save is a commit that the host builds, so a page is built whatever the setting

### Rendering pages on a host

With `pages: 'cached'`, a page is drawn when it's first asked for, so the host app also brings what draws it: an Astro adapter, the part that lets Astro run on that host. The Cloudflare host app brings Astro's Cloudflare adapter, and another host app brings that host's the same way. The site's own configuration never names an adapter.

#### The Worker

- **It answers first:** the CMS's Worker, the site's server code, is the site's entry. Its permissions, secrets, logging, and rate limits apply to every request before Astro sees it
- **Files and pages:** a request for a file in the build is served from the build. Any other address goes to Astro's handler, which draws the page from the database
- **The database binding:** the site's database is a D1 binding, Cloudflare's link from a Worker to a service. The storage provider names it, and the Worker and the live loader, the code that fetches content for Astro, share it
- **No bindings of its own:** the adapter adds no storage, session, or image binding, because every binding belongs to a contract. Sessions and the adapter's image transforms are off
- **Secrets:** `compatibility_flags` in the site's `wrangler.jsonc` holds these two. The starter has both, and the check fails on a site whose apps have server code without them:
  - `nodejs_compat_do_not_populate_process_env`, so no code reads a secret from `process.env`
  - `disallow_eval_during_startup`, so no code is built from text when the Worker starts
- **Pinned version:** the host app pins the adapter's version, because a new major version can change how the site is configured and deployed

#### Building and deploying

- **What the build writes:** the site's static files go to `dist/`. The server code goes beside it to `dist-server/`, which holds the Worker's generated configuration. Anything that reads `dist/` today reads the same files
- **Building:** the host's build setting runs `npx morpheme ci-build`, because the Worker's configuration is generated and its `build` line is not read. On Cloudflare, you set the Build command once in the site's build settings, and leave the Deploy command as `npx wrangler deploy`
- **By hand:** when you deploy by hand, the site's `predeploy` script runs the same build
- **Deploying:** the site's `wrangler.jsonc` names the Worker in `src/worker.js`. The build writes a redirect to the generated configuration in `dist-server/wrangler.json`, so `wrangler deploy` and the host's build deploy it with no flag. The contract's preview and publish operations do the same for the host

#### Pages from the database

On a site with a database and `pages: 'cached'`, these are drawn when they're asked for: the front page, the blog and its tag pages, every page and post, the 404 page, the RSS feed, the search index, the cookie list, and the content sitemap.

- **Published only:** each reads the published rows. A draft, an unpublished edit, and a private document never show
- **A content file:** it fills any address that no page or post row holds. A row that isn't published shows nothing at its address, but the front page, the blog page, and the 404 page keep their file
- **No page at an address:** it answers 404, or redirects when a page has moved from it
- **The text:** a page's `text` is drawn as sanitised Markdown with its blocks
- **Title and language:** a `WebPage` row drawn at its own address takes the site's name for its title and `inLanguage` for its `lang`. Both come from the `site` row, read through its own live collection
- **A site's own pages:** a page in the site's `src/pages` is built as HTML. When a visitor opens it, it reads the current [cookie list](../data/cookie-list.md) from `/cookie-list.json`, so its Cookie list block shows the current cookies, and the ones a visitor has declined are removed, without a new build. When it can't be read, the page uses the list from the build

#### Pages built as HTML

With `pages: 'html'`, the build writes the same pages and files as HTML, so a visit runs no code to draw them.

- **Where the content comes from:** the build copies the published content from the site's database once, draws every page from the copy, and then deletes it. A draft is never in the build
- **Which database:** a build on Cloudflare, or with `morpheme ci-build`, reads the database that the `CONTENT` binding in `wrangler.jsonc` names, by its `database_id` or its name. Any other build reads the database on your computer
- **A binding without an ID or a name:** the build looks for the database that Cloudflare makes for the Worker. When there is none yet, the build draws the pages from the site's files only, and says so in its log. When the live site already has a database, the build stops instead, and the live site stays as it was. Give the binding its `database_id` when the database has another name
- **When the database can't be read:** the build stops, and the live site stays as it was. The same happens when `wrangler.jsonc` has no `CONTENT` binding
- **Access:** the token that builds the site needs to read D1. Cloudflare's [default build token](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#api-token) doesn't list that permission, so when the build's log says the database can't be read, add **D1** to the token in the Cloudflare dashboard, under **My Profile** > **API Tokens**
- **An address that can't be built:** a page or a tag page is left out, and the build's log names it, when it can't be a file of its own. The other pages are built, and the sitemap lists only those. These can't be built:
  - an address that doesn't end with `/`
  - an address over 1,024 bytes, or with a part over 255 bytes
  - an address with `..`, an empty part, a `%`, `?`, `#`, `\`, a line separator, or a control character
  - an address with a part that ends with `.html`, or that is the address of a file in `public/`, like `/favicon.svg/`
  - an address where the site has files of its own: one whose first part is `editor` or `404`, starts with `.` or `_`, or ends with `.xml`, `.json`, or `.txt`
  - an address with an accent stored apart from its letter, instead of as one character
  - a tag with a `/`
- **The cookie list:** the build writes `/cookie-list.json` too, so a change to the list shows after the next build
- **No page at an address:** the Worker looks the address up in the database, and redirects when a page has moved from it, or answers 404

#### Starting a build

With `pages: 'html'`, `update` starts a build on Cloudflare and returns `building`. A change shows when its build is done. Set this up once:

1. In the Cloudflare dashboard, open the site's Worker, then **Settings** > **Builds** > **Deploy Hooks**
2. Create a deploy hook, a secret address that starts a build, for the branch your site is built from
3. Run `npx wrangler secret put DEPLOY_HOOK_URL` and paste the address. Anyone who has it can start a build, so never put it in the code

- **Several changes at once:** a change before a build has begun is in that build. A change during a build gets the next one
- **What starts a build:** a change that visitors can see. Saving a draft, or archiving a page that was never published, starts none, and `update` then returns `live`
- **When a build can't start:** the publish still stands, its answer has a warning that says why, and the Worker tries again each minute. The change is stored in the same transaction as the publish, so it's never forgotten
- **When a build fails:** the live site stays as it was. Each build holds the last change it read, so the Worker can see when that change isn't live. It starts the build again after 30 minutes, and then waits twice as long each time, up to a day, until the change is live

#### The cache

- **How long:** a page from the database is kept in the host's cache for an hour (`PAGE_MAX_AGE`)
- **What is kept:** only a found, published page carries cache headers. Every other response is `no-store`
- **Tags:** they say what to clear when something changes. A page is tagged with the rows it reads, the addresses it looks up, its own address, and one tag for all pages. A page that lists or queries pages or posts also carries a tag that every publish, unpublish, archive, and restore clears
- **What `update` clears:** the tags of the `@id`s it gets, and of the current, published, and previous addresses of the pages and posts among them
- **What clears every page:** a change to a global with a fixed `@id` (the site, the business, the footer)
- **Pages that read a lot:** a page that reads more than 900 rows and addresses is cleared by every change
- **When clearing fails:** the publish still stands. The gateway [tries again each minute](../data/reading-and-saving.md#clearing-the-cache), so a page is out of date for about a minute, and for an hour at most

#### A site's own live collections

A live collection is content that Astro reads when a page is drawn. Two rules for a site's own:

- **Read the binding inside the loader:** `src/live.config.ts` runs in Node while Astro builds and generates types, and in the Worker when a page is drawn. Read the database binding when the loader is called, never at the top of the file, where it doesn't exist yet
- **Name it differently:** a live collection can't share a name with a content collection. Use a name like `webpages`, not `pages`

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
