# Architecture

How the parts of `@morphemecms/cms` fit: what each does, what it may know of the others, and the path of one save from the editor to the live site.

## Overview

A site is a repository on GitHub that installs the package `@morphemecms/cms`. The site holds its content, its settings and its own themes and apps; the package holds everything else [CLAUDE.md, *This is the CMS, not the store*; [starter](starter.md)].

| Part | Where | What it does |
| :--- | :--- | :--- |
| Editor | `src/`, `pages/editor/` | A React application at `/editor/`. It reads and writes the site's files through the Worker. See [editor](editor.md). |
| Site | `astro.mjs`, `pages/`, `site/`, `theme/` | An Astro build of the site's content, with the theme in use. See [site](site.md). |
| Worker | `worker/` | The site's one Cloudflare Worker, in front of the static assets. See [worker](worker.md). |
| Library | `lib/` | Helpers the editor, the site, the Worker and the scripts share, and the app sandbox. |
| Command line | `bin/morpheme.mjs`, `scripts/` | The `morpheme` command and the scripts behind it. See [build and checks](build-and-checks.md). |
| Theme | `theme/` | The default theme *Material*: tokens, styles, UI components, blocks, layouts. See [theme contract](theme-contract.md). |
| Apps | `src/apps/<id>/` of a site | Blocks, lists, Worker parts and build steps an app adds. See [app contract](app-contract.md). |

## Specs

### The path of a save

1. A person opens `/editor/` and signs in with GitHub. The Worker keeps the token in a cookie only it can read; the browser never holds it [`worker/session.js`; `src/github.ts`].
2. The editor reads the site's files from the Worker (`/api/github/*`), which answers from its R2 cache of git objects or from GitHub [`worker/editor-github.js`, `worker/files.js`].
3. A save is one commit on the site's branch (`repo.branch` in `src/site/config.ts`). GitHub refuses it when the person has no write access, and the Worker refuses it (409) when a file changed elsewhere since the editor loaded it [`worker/editor-github.js`].
4. Cloudflare builds the commit (`npx morpheme ci-build`) and deploys the static site and the Worker [`starter/wrangler.jsonc`].
5. Each build writes its commit to `/editor/version.json`. The editor asks for it until the saved commit is live, then says the site is updated [`src/deploy.ts`, `pages/editor/version.json.js`].

The repository is the one source of truth. The Worker's R2 bucket is a cache keyed by git object id and a store of autosaved drafts; it holds nothing that git does not [`worker/files.js`, `worker/autosave.js`].

### What each part may know

- The editor and the site read the same theme (`@theme`) and the same site settings (`@site/config`). The editor has no style system of its own [CLAUDE.md, *One theme for the site and the editor*].
- The Worker is the same for every site. It reads a site's settings and apps only through the aliases `@site/config` and `@site/worker` that the site's `wrangler.jsonc` sets [`worker/index.js`, `starter/wrangler.jsonc`].
- A file in `lib/` that the Worker imports has no package imports and does no I/O of its own; the caller passes I/O in [`lib/versions.mjs`, `lib/scheduled.mjs`, `lib/cms-version.mjs`: "No dependencies, so the Worker can use it"].
- The app sandbox in `lib/sandbox/` (QuickJS) is the security boundary for app code that runs at build time [CLAUDE.md, *Key folders*].
- The package never contains a site's content, and a site never edits a file in `node_modules/@morphemecms/cms`. A site changes the CMS only through its settings, its theme and its apps [CLAUDE.md, *This is the CMS, not the store*].

### How the build fits together

`astro.mjs` exports `siteConfig()`, which a site calls from its `astro.config.mjs`. It adds the CMS's routes (`pages/`), the Markdown plugins, the sitemap, critical CSS, the image-loading script, each page's Content-Security-Policy, the app build steps, the licence list, and the Vite aliases `@site`, `@data`, `@theme` and the app folders [`astro.mjs`].

### Folders a site owns

`src/content/` (pages and posts), `src/data/` (settings), `src/drafts/` (waiting versions, never built), `src/site/` (`config.ts`, `worker.js`), `src/themes/` and `src/apps/` (installed from the store or the site's own), `public/` (images, files, `_redirects`) [`starter/README.md`].

## Guidelines

- Put a change in the part that owns it. A theme or an app imports from `@morphemecms/cms` only the specifiers in `lib/public-imports.mjs`; `npm run check:imports` fails on any other [`scripts/check-imports.mjs`].
- Never read a site's `src/` from the package at runtime of the Worker; the Worker gets a site through the two aliases.
- A new Worker address, cron or binding is a decision about the Cloudflare limits: read [cloudflare](cloudflare.md) first.
- A fault found in one part is fixed in that part, never worked around in another.

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: the parts, the save path and the two aliases are the same for every site, theme and app; a site only changes what it owns.
