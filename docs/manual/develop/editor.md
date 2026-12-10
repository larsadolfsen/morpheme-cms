# Editor

The editor at `/editor/`: a React application that signs a person in with GitHub, reads a site's files, lets them change content and settings, and saves each change as one commit.

## Overview

The editor is one static page (`pages/editor/index.astro`) that loads `src/App.tsx`. It is not in the sitemap and not for search engines. It uses the same theme as the site [CLAUDE.md, *One theme for the site and the editor*]. It has no server of its own: everything it asks goes to the site's Worker [`src/github.ts`; see [worker](worker.md)].

## Specs

### Address and screens

- The part after `#` says what is open, so reloading keeps the screen: `list/<id>`, `settings`, `new/<id>`, `company/<part>`, `files`, `seo/<part>`, `appearance/…`, `style/<part>`, `developer/…`, `apps/<app>`, `blocks/<block>`, a file path for a file being edited, and the others listed at the top of `src/App.tsx`.
- A setting that belongs to a site is a form built from the site's own definitions (`src/site/`, an app's `app.json`). The editor never hard-codes a site's field names [`src/App.tsx`; `src/site/` of the starter].
- A part's field with several choices opens on a page of its own over the form, which keeps what was typed (`<form>/<field>`) [`src/App.tsx`].

### Sign-in and saving

- Sign-in is a redirect to GitHub and back, so it works in the installed app on a phone. The token stays in the Worker's cookie [`worker/oauth.js`, `worker/session.js`].
- Who may save is decided by GitHub: only a person with write access to the repository. The editor never checks it itself [`worker/oauth.js`, `src/github.ts`].
- A save is one commit: `POST /api/github/commit` with the changed files. The Worker refuses it with 409 when a file changed elsewhere since the editor loaded it (the editor keeps each file's git blob id) [`worker/editor-github.js`, `src/github.ts`].
- A commit message names what changed, in the site's language, whoever saved [`src/i18n/index.ts`].
- After a save, the editor asks `/editor/version.json` until the site is built with the commit, then says so. It gives up after 20 minutes (10 with paid builds) [`src/deploy.ts`].

### Versions of a page and drafts

A page or post has the page file in `src/content/` (live, or `status: draft`) and waiting versions in `src/drafts/`, which no build reads. `lib/versions.mjs` holds the functions that publish, schedule, unpublish, discard and save a waiting version; the editor, the Worker and an app call the same ones [`lib/versions.mjs`].

With **R2 caching** on (*Settings › Developer › Caching and builds*), the editor sends the text a little after each change (1.5 s) to the Worker, which keeps it in R2. It moves to git as the waiting version when the person leaves the page or after five minutes idle. With it off, nothing is kept until `Save` and the editor says `Not saved` [`src/autosave.mjs`, `worker/autosave.js`, `src/r2Caching.ts`].

### Blocks

- A standard block is a folder `src/standard/<type>/` with `index.tsx` (what the editor knows: name, icon, fields, card text), `view.ts` (the view made from its fields) and `load.ts` (the same view on the site). Its look is the theme's: `theme/blocks/<type>/View.tsx` [`src/registry.tsx`].
- A new folder is a new block in the editor and on the site; nothing else lists it [`src/registry.tsx`].
- An app adds blocks in `src/apps/<app>/blocks/`, with its own `View.tsx` and `viewOf.ts`. An app never adds a standard block, and a theme has no blocks of its own, only the look of the standard ones [CLAUDE.md, *The standard blocks*; `src/registry.tsx`].
- The standard blocks are `buttons`, `cards`, `carousel`, `cookies`, `expand`, `imagegrid`, `list`, `notice`, `posts`, `pricecards`, `steps`, `table`, `testimonials` and `video` [CLAUDE.md, *The standard blocks*]. See [blocks](../blocks/index.md).
- What belongs to one item of a block (a row, a card, a price card) is typed or picked where it stands, never in a sheet. *Block settings* holds only what applies to the whole block [owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].

### Preview

`Preview` shows the page as the site draws it, with what the form holds now, without saving. It fetches the site's own page and puts in only what was changed, so the header, footer, layout and CSS are the site's. The text goes through Astro's Markdown pipeline [`src/pagePreview.tsx`].

### Language and theme

- The editor's language is the one picked on *Account*, else the browser's (same code, else same language), else the site's `locale`. English (`en-US`) is the reference; every other language translates it. See [languages and time](languages-and-time.md).
- Light or dark follows the phone or computer, or the choice on *Account*, set as `data-theme` on `<html>` [`src/theme.ts`].
- The site's colours, motion and tokens are put in the editor at once when changed, before the next build [`pages/editor/index.astro`, `src/theme.ts`].

### Installed as an app

The editor has a web manifest without colours on purpose, so the phone's bars follow light or dark mode. A service worker (`pages/editor/sw.js.js`) shows notifications; the Worker sends them through Web Push [`pages/editor/index.astro`, `worker/push.js`].

### Editor on its own address

With the Worker variable `EDITOR_HOST`, the editor is served on that address only, and the public site on the other, so a script on the public site cannot reach the editor's session [`worker/editor-host.js`].

### The demo's editor

The demo's build adds an editor that works without sign-in and keeps saves in the browser (`scripts/demo-editor.mjs`). The package has no code path that skips sign-in [`scripts/demo-editor.mjs`; CLAUDE.md, *Reports to the owner are short*].

## Guidelines

- **No own components.** Every control and surface is the theme's component, used through `src/ui.tsx` (`theme/ui`). A missing component is asked of the PM, never built on one screen [skill `developer`, *The hard rule: no own components*].
- **Material 3.** Every editor screen follows what m3.material.io prints, read from the real page [owner, 26 Nov 2026: "Everything in the editor should follow md3"; CLAUDE.md, *Material 3 everywhere*]. See [components](../components/index.md).
- **Colours.** Colours in the editor's block parts (`src/editor.css`, `src/Inline*.tsx`) come only from the theme's `--mo-*` roles and `currentColor`; never a fixed value, never a mix of roles [CLAUDE.md, *Colours in editor-drawn block parts*].
- **Text.** The editor's texts follow M3's *Word choice* [CLAUDE.md, *Word choice*; https://m3.material.io/foundations/content-design/global-writing/word-choice].
- **Icons.** Icons are Material Symbols by name, through `src/icon.tsx` [CLAUDE.md, *Icons are Material Symbols*].
- **Site data.** What is a site's own (fields, group names, block names) is written in the site's language and shown in the editor's through the site's texts (`@site/texts`) [`src/i18n/index.ts`].
- **Round trip.** A page that is loaded and saved without a change is the same text. `npm run check:editor` loads every page and post into the editor and checks the HTML and front matter are unchanged [`scripts/editor-roundtrip.mjs`].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: https://m3.material.io/foundations/content-design/global-writing/word-choice (named by CLAUDE.md, not reread) · MWG: none · Every site: the editor is the same for every site; a site changes only its own data, theme and apps, never the editor.
