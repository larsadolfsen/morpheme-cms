# Content in a database, pages still static (Cloudflare first)

Brainstorm, 9 Dec 2026. Status: **draft, not approved** (owner, 9 Dec 2026: "write the spec, but it is not approved"). No line or
version is set. Nothing here is built until the owner approves it.

## The question

Owner, 9 Dec 2026: "I want this cms to be a cloud cms. Firebase azure and Cloudflare is the main ones. I still want to make it static.
If I would like to compete with wp, would a site built from a database (still astro) be better". Then: "We start with Cloudflare", "You
will make a mixed version", and "We don't look at what's fastest to build. We look at what's best to build."

## The answer in short

Code stays in git; content moves to a database. A site's theme, apps, settings code and the CMS version stay in its GitHub repository and
are built and deployed as today. Pages, posts, the header, footer and menu, media and users move to Cloudflare (D1 for content, R2 for
files). Visitors still get static HTML:

1. **Each page is rendered to static HTML when it is published**, stored in R2 and served from the edge. No page is rendered when a
   visitor asks for it.
2. **The parts every page shares** (header, footer, menu, cookie banner) are stored once and added to the page by the Worker as it streams
   it out (`HTMLRewriter`). A header change is one save and shows on every page at once.
3. **Only the pages a change touches are rendered again.** The renderer records what each page read, so a new post re-renders the pages
   that list posts, and nothing else.
4. **A change to everything** (a new theme, a CMS update, an import) builds a complete new version in the background and switches to it
   in one step. Visitors never see half a site.

The database sits behind small adapters, so Firebase and Azure can follow without a rewrite.

## Why a database, measured against WordPress

The order of priority (`CLAUDE.md`): the people who use it, then vibe coders and their AI, then income.

| | Git (today) | Database (this spec) |
| :--- | :--- | :--- |
| Save to live | A commit and a full build: minutes (3 min 41 s on Sara's site, `plans/2026-11-18-build-and-check-speed.md`) | One page rendered: about a second |
| Site owner needs | A GitHub account behind the scenes | Only the site's own sign-in |
| Several writers at once | Commits can collide | Rows; a page can be locked while edited |
| Roles, revisions, search | Hard on top of files | Tables and queries |
| Many posts and images | The repository and the build grow | The database grows; the build does not |
| A broken build | Stops every save (`specs/2026-11-25-safe-cms-update-design.md`) | Stops code changes only; content saves still go live |

## Why this way and not another

Three ways were weighed with the owner on 9 Dec 2026.

- **A. Fully static, re-render on every change.** A header change re-renders the whole site: minutes on a large site, and a half-updated
  site while it runs. Rejected: worse for writers.
- **C. Render on the first visit, then keep it** (the design of `specs/2026-11-30-astro-ssr-edge-rendering-design.md`). The simplest to
  build, but the first visitor and Google get a slow page after every change, and an unrendered page fails when the database is down.
  Its cache, `caches.default`, is also kept per data centre, so `cache.delete()` empties one data centre only; other data centres keep
  the old page. Rejected: worse for visitors and SEO.
- **B. Mixed, chosen.** Pages are static from the moment they are published, shared parts change at once, and the site keeps serving
  when the database is down. It is the most work to build; the owner chose what is best, not what is fastest to build.

If approved, this spec replaces the 30 Nov design's rendering on first visit and its edge cache; its measurements stay useful.

## How it works

### Where things live

| What | Where |
| :--- | :--- |
| Theme, apps, the site's code, the CMS version | The site's GitHub repository, built and deployed as today |
| Pages, posts, shared parts, settings edited in the editor, revisions, users, roles | D1 |
| Images, videos and their sizes | R2 (`media/`) |
| Rendered pages and shared parts | R2 (`out/<version>/…`) |
| Which version is live | D1, one row |
| Render jobs | Cloudflare Queues |
| Who is editing a page right now | A Durable Object per site |

### Publishing a page

1. The writer presses **Publish**. The Worker saves the page and a revision in D1.
2. The Worker puts a render job on the queue and answers at once. The editor shows the page as being published.
3. The queue's consumer renders the page with the site's Astro build (the same theme, blocks and components as today), writes the HTML
   to R2 under the live version, records what the page read, and marks the job done.
4. The editor says the page is live. The target is about one second.

A draft is never written to `out/`. Its preview is rendered on request in the editor only.

### Serving a page

1. The Worker reads the live version (a finished value kept in memory for a few seconds, never a pending promise: `CLAUDE.md`, *Worker*).
2. It fetches `out/<version>/<path>/index.html` from R2, through Cloudflare's cache.
3. `HTMLRewriter` replaces each placeholder (`<mo-part name="header">`) with the stored part, and marks the menu item of the page being
   viewed (`aria-current="page"`).
4. The page streams to the visitor.

Shared parts can have variants (a language, a page template such as a transparent header on the home page); the variant is part of the
key.

### What a change re-renders

When a page renders, the renderer records each read: one entry (`page:about`), a list (`posts:latest`, `posts:category:news`), a setting.
A change looks up the pages that read what changed and puts only those on the queue. When in doubt, everything, as in `lib/affected.mjs`:
an unknown read or a failed lookup re-renders the whole site as a new version.

| Change | What happens |
| :--- | :--- |
| A page's text | That page |
| A new or changed post | The post and the pages that list posts (home, blog, its categories) |
| Header, footer, menu, cookie banner | One save of the part; no page re-renders, unless the part changes which pages exist |
| A page's address | The page, the pages that link to it, and a redirect (`worker/movedAddresses.js`) |
| Theme, CMS update, import, site settings that every page reads | A new version, then the switch |

### A new version

Every page is rendered into `out/<new version>/`, in the background, by the queue. The editor shows **Updating site** with its progress.
When every page is done and checked, the live-version row is changed in one write. A failed render keeps the old version live and says
which page failed. Old versions are deleted after a few days, so the owner can switch back.

### The adapters

The core only talks to four interfaces. Cloudflare implements them first.

| Interface | Cloudflare | Firebase (later) | Azure (later) |
| :--- | :--- | :--- | :--- |
| Content store | D1 | Firestore | Cosmos DB or Azure SQL |
| Media store | R2 | Cloud Storage | Blob Storage |
| Output store and serving | R2 and the Worker | Hosting and Functions | Blob Storage and Functions |
| Jobs | Queues | Cloud Tasks | Queue Storage |

Firestore has no joins and limited queries. The content store therefore only asks what a document database can answer: by key, by one
field, sorted by one field, with a limit. Anything more is computed in the CMS. Otherwise Firebase becomes a rewrite.

## What it gives the people who use it

- Publishing and site-wide changes go live in about a second, without GitHub.
- New features become possible: revisions with restore, scheduled publishing to the minute (a Cron Trigger), search across the site
  (SQLite's full-text search in D1), several editors with page locks, roles, forms and comments.
- A broken code build no longer stops content saves.

## What it costs and the risks

- **We take over sign-in.** Without GitHub, Morpheme keeps its own users, passwords or passkeys, resets and roles. That is more security
  responsibility.
- **Images.** Today the build makes the image sizes with `sharp` (`morpheme images`), which cannot run in a Worker. They must be made at
  upload instead: in the browser before upload (free, no limits), or by Cloudflare Images (paid). Recommendation: in the browser.
- **Apps.** Contract 4's after-build step (`lib/afterBuild.mjs`) and the apps' reads run once per build today. In this model they run
  per render or per version, in the same QuickJS sandbox, which must then run in the Worker.
- **CPU limits.** Workers Free gives about 10 ms of CPU per call (to be checked against Cloudflare's current limits); the 30 Nov spec
  measured 5 to 40 ms per page render. Rendering may need Workers Paid ($5 a month) or a render split into steps. To be measured.
- **D1's limits.** About 10 GB per database and one write at a time (to be checked). Plenty for one site. A hosted service puts each site
  in its own database.
- **Migration.** Every site moves once, from markdown in git to D1, by an import that runs at the update. The old site keeps serving until
  the import is checked.
- **The demo and the checks** are built on files today. The demo must seed a local D1 (`wrangler dev`), and the demo editor without
  sign-in keeps saving in the browser.
- **Vibe coders and their AI lose content files in the repository.** A content API, write tools in the Morpheme MCP server and a
  `morpheme export` / `morpheme import` to markdown replace them.
- **Lock-in.** D1 is SQLite, so the content can always be exported; the adapters keep the rest portable.
- **Cost for the site owner.** The free tiers probably cover a small site (to be checked); R2 has no charge for serving files.

## Open questions for the owner

1. **Sign-in.** Without GitHub, do writers sign in with email and password, with passkeys, or both?
2. **Hosting.** Does each site owner run Morpheme in their own Cloudflare account (as with *Deploy to Cloudflare* today), do you host it
   for them (as WordPress.com), or both?
3. **Git for content.** Is git kept as an optional nightly export and backup of the content, or dropped for content?
4. **Workers Paid.** If rendering needs Workers Paid, may Morpheme require it, or must every site work on the free plan?

## What comes after approval

1. The Architect places it on the roadmap and splits it into lines.
2. Measurements before any build: render time per page in a Worker, D1 and Queues limits on the free plan, the cost of a site of 150
   pages and 10,000 visits a month.
3. Screens a person sees (users, roles, revisions, **Updating site**) are specified with the skill `material-3` from what m3.material.io
   prints.
4. Each spec that follows gets its test list (skill `qa`).
