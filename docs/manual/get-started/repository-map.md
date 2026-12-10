# Repository map

Each folder of `morpheme-cms` and what lives there. This repository is the only source of the CMS; a change to the editor, the theme, the Worker, the starter or the demo is a change here [CLAUDE.md, *This is the CMS, not the store*].

## Overview

| Folder | What lives there |
| :--- | :--- |
| `theme/` | The default theme *Material*: `styles/` (rules that read tokens), `styles/tokens/` (every custom-property declaration), `ui/` (UI components), `blocks/` (the standard blocks' look), `layouts/`, `components/`, `templates/`, `editor/`, `scripts/`. |
| `src/` | The editor: React UI, screens, fields, state, live preview, block registry, the dashboard and its widgets. `src/standard/<type>/` holds each standard block's contract. |
| `pages/` | The Astro pages of the site and the editor: the routing the CMS adds to every site (`index`, `[...slug]`, `blog`, `rss.xml`, `robots.txt`, `editor/`). |
| `lib/` | Helpers the editor and the site share: block parsing, image cropping, status, dates, video, the app sandbox (`lib/sandbox/`), the contract numbers (`lib/contracts.mjs`). |
| `site/` | What a site is built with: settings, theme loading (`theme.mjs`), image and link handling, content collections, the CSP sources. |
| `worker/` | The site's Cloudflare Worker: sign-in, the GitHub proxy, backups, redirects, scheduled tasks. |
| `bin/` | The `morpheme` command-line tool: image processing, build hooks, validation. |
| `defaults/` | The standard parts' defaults and their Danish texts (`defaults/i18n/da-DK/`). |
| `icons/` | The shipped icon data. |
| `starter/` | What a new site starts with (the *Deploy to Cloudflare* button). |
| `demo/` | A made-up site laid over the starter. The CMS is developed and checked with it, and the themes' images are taken of it. |
| `scripts/` | Build, check and generator scripts. They are not in the package. |
| `release-notes/` | Owner-facing release notes in English and Danish. |
| `.changeset/` | One changeset per pull request. |
| `docs/` | The documentation. `docs/manual/` is the source of decisions. |
| `.claude/skills/` | The rules a session loads for one kind of task. |

[Source: CLAUDE.md, *Key folders*; the folders as they stand in the repository.]

## Specs

- The package ships `astro.mjs`, `bin`, `defaults`, `demo`, `icons`, `lib`, `pages`, `release-notes`, `scripts`, `site`, `src`, `starter`, `theme` and `worker` (`files` in `package.json`).
- The Worker of the demo is `morpheme-demo`, defined by the root `wrangler.jsonc`. The Worker of a site is `morpheme-site`, defined by the starter's `wrangler.jsonc` [`wrangler.jsonc`, `starter/wrangler.jsonc`].
- A standard block has three places: its contract in `src/standard/<type>/`, its look in `theme/blocks/<type>/`, and its examples on the demo page of its main component (`/blocks/<page>/`) [CLAUDE.md, *The standard blocks*].

## Guidelines

- Put a change in the folder that owns it. A theme's look goes in `theme/`, never in `src/`; the editor and the site use exactly the same theme [CLAUDE.md, *One theme for the site and the editor*].
- Never confuse the CMS with the store. App, theme and icon-pack content that the store distributes lives in `morpheme-apps` and the store's own repository, not here.
- Never add a branch other than `main`, the Release PR's branch, feature branches, `hotfix/0.N`, the branches of open pull requests and `screenshots` [CLAUDE.md, *The flow*].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 9 Dec 2026 · M3: none · MWG: none · Every site: every site gets the same package folders; a site adds only `src/`, `public/`, `worker/` and its own config (see [starter](../develop/starter.md)).
