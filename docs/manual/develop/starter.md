# Starter

What a new site starts with, what belongs to the site and what the package owns.

## Overview

`starter/` is the site a person gets from the *Deploy to Cloudflare* button: a copy of this folder in their own GitHub repository, with the package `@morphemecms/cms` installed from npm [`README.md`, `starter/README.md`]. The package ships `starter/` and the demo is built over it, so the starter is also what the CMS is developed and checked with [CLAUDE.md, *Key folders*; `scripts/check-starter.mjs`].

## Specs

### What the starter holds

| Path | What it is |
| :--- | :--- |
| `src/site/config.ts` | The site's name, description, `locale`, `domain`, `siteDescription` and `repo` (`owner`, `name`, `branch`), through `defineSite`. Every other setting is the package's standard [`site/defineSite.mjs`]. |
| `src/site/worker.js` | What the Worker gets from the site: the apps, the contact details, the moved pages, the standard pages and the old addresses, and the app Worker parts from `worker/apps.js` [`starter/src/site/worker.js`]. |
| `src/content/` | Pages and posts (home, blog, contact, privacy policy, not found). |
| `src/data/` | The site's settings, one JSON file per setting (menu, footer, colours, theme, apps, redirects, cookies and the rest). |
| `src/drafts/` | Waiting versions of pages and posts. The build never reads it. |
| `src/themes/`, `src/apps/` | Themes and apps the site installs or writes. Empty at the start. |
| `public/` | Images, logo, icons, `_redirects`. |
| `worker/apps.js` | The app Worker parts, as the CMS writes it. `scripts/starter.mjs` writes it. |
| `astro.config.mjs` | `export default await siteConfig()` from `@morphemecms/cms/astro.mjs`. A site writes nothing else there [`astro.config.mjs`]. |
| `wrangler.jsonc` | The Worker's configuration (below). |
| `package.json` | Scripts, and the package pinned to the exact version it ships with. |
| `.githooks/pre-push` | Runs `npm run check` before a push. `prepare` turns it on. |

The starter's theme is the default theme *Material*, id `saturn` (`src/data/theme.json`) [`site/theme.mjs`; `starter/src/data/theme.json`].

### `wrangler.jsonc`

- `main` is the package's Worker, `node_modules/@morphemecms/cms/worker/index.js`. The aliases `@site/config` and `@site/worker` give it the site [`starter/wrangler.jsonc`].
- Bindings: KV `NOT_FOUND` and `PUSH`, D1 `CONSENT`, `ASSETS` for the static site. R2 `FILES` is commented out; the editor turns it on under *Settings › Developer › Caching and builds* when Cloudflare has the bucket.
- Two crons: `7 * * * *` and `* * * * *` (see [worker](worker.md) and [cloudflare](cloudflare.md)).
- `build.command` is `npx morpheme ci-build`: all the checks, or only the editor's when only content changed since the live commit. A branch that fails them is neither built nor deployed.
- `assets`: `./dist`, `html_handling: force-trailing-slash`, `not_found_handling: 404-page`, `run_worker_first: true`.
- `keep_vars: true` keeps the variables set in the dashboard on every deploy.
- Builds of other branches run `wrangler preview` (`"previews": {}`).

### Secrets

Set with `npx wrangler secret put <NAME>` [`starter/README.md`]:

| Secret | What it allows |
| :--- | :--- |
| `GITHUB_PUBLISH_TOKEN` | The Worker writes to the site's repository, also when it updates the CMS. Needs *Contents: Read and write* and *Checks: Read*. |
| `MORPHEME_STORE_KEY` | Connects the site to the Morpheme store. Without it the *Appstore* shows only the site's own apps and themes. |
| `MCP_VAULT_KEY` | Any long random text. Turns on *Assistants*: a client such as Claude connects to `/mcp` and reads the site. |

### Scripts

`predev` and `prebuild` run `morpheme images`. `build` is `astro build && morpheme after-build`. `check` is Prettier, `astro sync`, `tsc`, `check:content`, `check:editor` and `check:worker`. `check:screens` and `check:themes` run the editor's checks on the site [`starter/package.json`].

### Versions

`starter/package.json` pins `@morphemecms/cms` to the package's own `version` and lists every package the CMS's code imports. `node scripts/starter.mjs` writes both; `--check` fails when they differ. A pull request that changes the package version or an import runs it [`scripts/starter.mjs`; skill `developer`].

### A Danish site

`npx morpheme locale da-DK` lays the Danish pages and texts over the starter, once, in a new site. It sets `locale` to `da-DK` and deletes `i18n/` [`starter/README.md`]. See [languages and time](languages-and-time.md).

## Guidelines

- A site's change to the CMS goes in `src/site/`, `src/data/`, its themes and its apps. Never edit `node_modules/@morphemecms/cms` [see [architecture](architecture.md)].
- A change to the starter changes the demo, and `npm run check:starter` packs the package and builds the starter with it. Run it when the starter, the Worker or what a site installs changes [skill `checks`].
- A setting the starter needs from the Worker is passed through `src/site/worker.js`. Never import a site file from the package's Worker.
- Never add a migration or a fallback for an older starter: the starter, the demo and the owner's sites change to the new way in their own repositories [CLAUDE.md, *No backwards compatibility, no fallback*].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: every site is a copy of the starter with its own `src/` and `public/`; the Worker, the secrets and the scripts are the same for each.
