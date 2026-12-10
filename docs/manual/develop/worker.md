# Worker

The site's one Cloudflare Worker: what it does in front of the static site, what it keeps, its crons, and the rules every line of it follows.

## Overview

The Worker (`worker/index.js`) is the same for every site. It serves the static assets and adds only what static files cannot: redirects, sign-in, the editor's way to GitHub, the editor's own data, scheduled work and notifications. A site gives it two things through the aliases in its `wrangler.jsonc`: `@site/config` (`src/site/config.ts`) and `@site/worker` (`src/site/worker.js`: redirects, apps, texts) [`worker/index.js`, `starter/wrangler.jsonc`]. See [architecture](architecture.md) and the limits in [cloudflare](cloudflare.md).

## Specs

### Bindings and secrets

| Name | Kind | Holds |
| :--- | :--- | :--- |
| `ASSETS` | assets | The built site (`dist/`). |
| `NOT_FOUND` | KV | The addresses visitors came to that do not exist; each person's dashboard (`dashboard:<id>`) and editor settings, by their GitHub user id. |
| `PUSH` | KV | Devices for notifications, the saves they wait for, the CMS update's state. It holds secrets, so nothing else goes in it. |
| `CONSENT` | D1 | The consent log: the visitors' answers in the cookie banner; the Worker deletes answers older than two years each hour. Also the store key from *Connect to Morpheme*, and the assistants' sign-ins. |
| `FILES` | R2, optional | The cache of the site's git objects and the autosaved drafts. On only when the owner turns on *R2 caching* and Cloudflare has the bucket. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | secrets | The GitHub App of the editor's sign-in. |
| `GITHUB_PUBLISH_TOKEN` | secret | A token with Contents read and write on the repository, for the Worker's own saves (scheduled publishing, the CMS update, an app's save). |
| `MORPHEME_STORE_KEY` | secret | The site's key to the store; it never leaves the Worker. |
| `MCP_VAULT_KEY` | secret | Turns on *Assistants* and encrypts connectors' credentials. |
| `EDITOR_HOST`, `PUBLIC_HOST` | variables | The editor on its own address ([editor](editor.md)). |

[`starter/wrangler.jsonc`, `starter/README.md`, `worker/*.js`]

### Addresses

| Address | Does | File |
| :--- | :--- | :--- |
| `/oauth/*` | Sign-in with GitHub (redirect, never a popup), cookie set. | `oauth.js`, `session.js` |
| `/api/github/*` | The editor's questions to GitHub: `head`, `files`, `trees`, `texts`, `blob/<oid>`, `commit`, `graphql` (questions only), `logout`. | `editor-github.js`, `files.js` |
| `/api/store/*` | The store's catalog and files, with the site's key. | `store.js`, `store-connection.js` |
| `/api/autosave*` | Autosaved drafts in R2, and their move to git. | `autosave.js` |
| `/api/dashboard`, `/api/settings` | Each person's dashboard and editor settings. | `dashboard.js`, `settings.js` |
| `/api/not-found`, `/api/consent`, `/api/apps/problems` | The 404 list, the consent log, an app's build problems. | `not-found.js`, `consent.js`, `app-problems.js` |
| `/api/push*`, `/api/cms*` | Notifications; the CMS's own updates. | `push.js`, `cms-update.js` |
| `/api/r2`, `/api/plan`, `/api/status` | Whether Cloudflare has the bucket; whether the account is on Workers Paid; GitHub's and Cloudflare's status. | `r2-status.js`, `plan-status.js`, `service-status.js` |
| `/mcp`, `/.well-known/oauth-*`, `/api/mcp/connections` | The site's read-only MCP server for assistants, its OAuth sign-in (GitHub as identity) and the list of connections. | `mcp.js`, `mcp-oauth.js`, `mcp-connections.js` |
| `/api/mcp-client/<app>`, `/api/media-providers` | A connector app's MCP connection; media providers an app brings. | `mcp-client.js`, `media-providers.js` |
| `/api/<app>/…` | An installed, enabled app's own Worker part. A disabled or missing app answers 404. | `index.js` |
| every other address | Redirects, then the assets. | `index.js` |

### Sign-in and saving

- GitHub decides who may save: only a person with write access to the repository. The Worker keeps what GitHub said a token may do for ten minutes [`worker/session.js`, `worker/oauth.js`].
- The token is in an `HttpOnly` cookie on the editor's own address. A request counts only when it comes from the editor's own page (the cookie is `SameSite=Strict`, which still sends from another address of the same domain) [`worker/session.js`].
- A save is one commit on the site's branch. The Worker refuses it with 409 when a file changed since the editor loaded it. A scheduled publish, a CMS update or an app's save is a commit in the Worker's own name with `GITHUB_PUBLISH_TOKEN`, or in the person's when they asked for it in the editor [`worker/editor-github.js`, `worker/github.js`, `worker/index.js`].

### Cache and autosave in R2

- R2 holds git objects under `<owner>/<repo>/blob/<oid>` and `<owner>/<repo>/tree/<oid>`. An object never changes, so the cache never needs telling something changed. GitHub is asked for the branch's head every time, and for the rest only what R2 does not have [`worker/files.js`].
- Without the binding (a preview of a branch), or when R2 fails, everything comes from GitHub, and a save never waits for R2 [`worker/files.js`].
- An autosave is `<owner>/<repo>/autosave/<page file>/<version id>`, at most 1 MiB. It moves to git as the waiting version when the person leaves or after a long idle, and a sweep each hour moves the rest. Without the binding every answer is 409 `off` [`worker/autosave.js`].

### Crons

`7 * * * *` (each hour) and `* * * * *` (each minute) [`starter/wrangler.jsonc`, `worker/index.js`]:

| Cron | Does |
| :--- | :--- |
| Each minute | `waitForBuilds` (has the site been built with a save, for the notification), `watchUpdate` (did the CMS update build), `postRelease` (a new release to post on the blog, only on a site that sets `releasePosts`). |
| Each hour | `publishScheduled` (publish what is due), `sweepAutosaves`, `dailyCheck` (the CMS update check, once a day at 03:00 in the site's time zone), `forgetOldConsents`, `forgetUninstalled`, `forgetProviderKeys`, and each enabled app's `scheduled`. |

### The CMS's own update

Once a day at night the Worker asks npm for the newest `@morphemecms/cms`, commits it to a branch `cms-update-<version>` cut from the site's branch, and lets Cloudflare build it as a preview. A green build is moved onto the site's branch (a fast-forward, never a force) and the branch is deleted. A red build is deleted and the version is tried again after 24 hours; the site's branch is never touched. An update that fails once on the site's branch is undone to the version the Worker runs [`worker/cms-update.js`].

### Redirects

The Worker sends a visitor in one hop to where a chain of redirects ends: the site's old addresses (`oldAddresses`, `{ ids, paths }`), the editor's redirects (`src/data/redirects.json`), the CMS's own moved addresses (`worker/movedAddresses.js`), and the front and blog pages' own addresses to `/` and `/blog/`. An address without its trailing slash gets it in the same hop. A redirect chain is followed at most ten steps [`worker/index.js`].

### Hostnames

- `*.workers.dev` and `EDITOR_HOST` get `X-Robots-Tag: noindex, nofollow`. The site's own domain never does [`worker/index.js`].
- A visitor on the site's 404 page is recorded for the editor, except on `EDITOR_HOST`; a preview of a branch has no storage and keeps nothing [`worker/index.js`].

## Guidelines

- **No pending I/O promise in module memory.** Cloudflare binds each I/O promise (D1, KV, R2, `fetch`) to the request that started it. Worker code never keeps a pending one in module memory for later requests: when the first request stops, every later request that awaits it hangs. Keep only finished results (a flag or a value set after `await`). `node --test scripts/pending-shared.test.mjs` fails on it; a deliberate exception carries the comment `// pending-ok` with its reason [CLAUDE.md, *Worker: no pending I/O promise in module memory*].
- **Same for every site.** A Worker file never names a site, a theme or an app. What differs comes through `@site/config` and `@site/worker` [`worker/index.js`].
- **Name the limit.** A new address, cron, binding or write states which Cloudflare limit it relies on, read from Cloudflare's page [cloudflare](cloudflare.md).
- **Never put the token in the browser.** No Worker answer carries the GitHub token, the store key or an app's credentials [`worker/session.js`, `worker/store.js`, `worker/mcp-client.js`].
- **A file the Worker shares with the editor** (`lib/versions.mjs`, `lib/scheduled.mjs`, `lib/cms-version.mjs`) has no package imports; the caller passes I/O in so a test can run it [headers of those files].
- **Tests.** `npm run check:worker` runs the Worker's own code against a git repository made for the check, with R2 in memory: with the cache, without it and with an R2 that fails, the editor must get exactly the files git has [`scripts/check-worker.mjs`].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: one Worker, the same code on every site; a site gives only `@site/config`, `@site/worker`, its bindings and its secrets.
