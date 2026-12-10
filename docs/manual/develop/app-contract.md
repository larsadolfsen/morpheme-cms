# App contract

The rules between the editor and an app: what an app is, what it may read, import and draw, and how its code runs.

## Overview

An app is a folder `src/apps/<id>/` in a site: blocks, lists, slots, widgets, a Worker part and build steps. Its id is the folder's name and is not in `app.json`. The contract is `APP_API` 8 in `lib/contracts.mjs`; the editor reads `APP_APIS` `[8]` only, and a manifest with any other `api` fails with `The key "api" must be 8.` [`lib/contracts.mjs`, `lib/appManifest.mjs`]. An app brings its own blocks, never a new standard block [CLAUDE.md, *The standard blocks*]. This page is the whole contract.

## Specs

### `app.json`

One `app.json` sits in the app's folder. An unknown key fails the check [`lib/appManifest.mjs`].

| Key | Required | Meaning |
| :--- | :--- | :--- |
| `api` | yes | `8`. |
| `label`, `publisher`, `license` (SPDX), `hint`, `version` (semver) | yes | The app's name in English, who made it, its licence, a short text, its version. |
| `icon` | yes | The icon, by its Material Symbols name (`event`) [`demo/src/apps/*/app.json`; CLAUDE.md, *Icons are Material Symbols*]. |
| `description`, `category`, `keywords`, `thirdParty` (`{ name, license, url }[]`), `releaseNotes` (by version), `screenshots` | no | Text, search words, others' code or assets, notes, images. |
| `settings` (`{ fields, values, example? }`), `lists` (`OwnedList[]`), `kinds` (`Record<list, AppKind>`, no `draw`), `cookies`, `csp` (`Record<directive, host[]>`), `reads` | no | What the app has, owns, sets and may read. |
| `hooks`, `afterBuild` | no | `hooks` lists exactly the files in `hooks/`; `afterBuild` is true exactly when `after-build.ts` exists. |
| `role` | no | `connector` (sends data to, or loads code from, an outside service) or `plugin` (no outside access). Without it, an app with an `mcp` server or a host in `csp` is a connector, any other a plugin. |
| `mcp` | no | `{ server, auth, tools }` of a connector: `server` is an https name (no port, user info or IP address), `auth` is `oauth`, `token` or `none`, `tools` is a non-empty list of names matching `^[a-z0-9_-]+$`, each once. `auth: "token"` needs a settings field `token` with `"secret": true`. |
| `mediaProviders` | no | Sources of images for the image picker, data only (below). |

A `screenshots` entry says what the image shows with `shows`: `block:<type>`, `kind:<list>:<n>` (`0` without variants), `list:<id>`, `settings` (with made-up `values`) or `page`; the file is `<n>-block-<type>.jpg`, `<n>-kind-<list>-<n>.jpg`, `<n>-list-<id>.jpg`, `<n>-settings.jpg` or `<n>-page.jpg`, `<n>` being the entry's place from 1. An unknown keyword is a build problem; `npx morpheme app-screenshots` takes the images [`lib/appShots.mjs`]. Each cookie's `when.setting` is a field in `settings.fields`, written `{ "setting": "<field>" }`. A store app has every text in en-US; other languages are optional. A site's own app may set `defaultLanguage` in `defineApp` [`lib/appManifest.mjs`; `docs/app-contract.md`].

### Files and places

`editor.ts` (the editor's code), `texts.json` (texts in other languages), `worker.js`, `build.mjs`, `slots/`, `blocks/`, `script.ts`, `hooks/`, `after-build.ts` and `check-page.md`. Each place has one access level [`lib/appPlaces.mjs`]:

| Place | `sandboxed` | `full` | `none` |
| :--- | :--- | :--- | :--- |
| `build` | only `hooks/` and `after-build.ts` | `slots/`, `blocks/`, a kind's folder or `build.mjs` | no build code |
| `editor` | unused | `editor.ts` | no `editor.ts` |
| `worker` | unused | `worker.js` | no `worker.js` |
| `pages` | unused | a `script.ts` or slot script | none |

`sandboxed` code runs in QuickJS with the limits below; `full` code runs without it, and the store gives `full` only to first-party publishers.

### The sandbox

- **Reads.** An app gets only the scopes in `reads`: `pages` (`{ address, title, blocks }[]`), `pages.text` (adds `text`), `cookies`, `apps` (`{ id, version, settings, cookies, csp }[]`) and `csp.allowed` (hosts the owner allowed) [`READ_SCOPES`].
- **Hooks.** `hooks/<place>.ts`; `page-colors` is the only one. Input: the page's address, images, settings, roles and the colours so far; helpers `pixels(image)` and `readable(colors)`; output `Colors` or `undefined`.
- **After-build.** Runs once per build with `{ settings, reads, build }` (`build` is `{ commit, committed }`) and the helper `hash(text)` (SHA-256, hex). It returns `{ files }`: at most 20 names matching `^[a-z0-9-]+\.json$`, written to `dist/_apps/<id>/<name>`, which the Worker serves to no one.
- **Limits** [`lib/sandbox/runner.mjs`]: a hook 1000 ms, 64 MB, 256 KB output; after-build 30000 ms, 256 MB, 5120 KB.
- **Imports.** A sandboxed file imports its own folder, `@app/self` and `@morphemecms/cms/lib/colors`, `…/lib/dynamic-colors`, `…/lib/hooks`. Nothing else.
- **Problems.** A failed result is dropped and listed in `dist/_apps/_problems.json`; `GET /api/apps/problems` gives it to the signed-in editor, and the app's page shows it. An app never fails the build.

### What `full` code may import

A theme or an app imports from `@morphemecms/cms` only the specifiers in `PUBLIC_IMPORTS` [`lib/public-imports.mjs`]; `npm run check:imports` fails on any other. It also imports its own parts: `@theme/ui/…`, `@theme/blocks/…`, `@theme/components/…`, `@theme/layouts/…`, `@theme/editor/…`, `@site/…`, `@data/…`, `@app/self` and relative paths. `@app/self` gives `self.id`, the folder's name; only files under `src/apps/<id>/` may import it. Use `self.id`, never the folder's name [`site/appSelf.mjs`]. The version functions (`publish`, `schedule`, `unpublish`, `discard`, `saveDraft`) are in `lib/versions.mjs`.

### Connectors and plugins

- A plugin lists no host in `csp` (only keywords such as `'self'` and schemes such as `data:`); the build refuses it otherwise. Its `worker.js` and other `full` code may not use `fetch`, `WebSocket`, `XMLHttpRequest`, `connect` or `import()` of a URL; `check:content` refuses it (`fullCodeProblems` in `lib/sandbox/bundle.mjs`). The scan stops mistakes, not a determined author.
- The site's Content Security Policy is built from the active apps' `csp`.
- A connector's `mediaProviders` add image sources: a request template and a mapping. The Worker makes the requests, to the hosts in `csp` only, and keeps the owner's key sealed in D1 [`docs/superpowers/specs/2026-11-11-media-providers.md`].

### CSS and classes

- No Tailwind: no utility class, `theme()`, `@theme`, `@apply`, `@source` or `--tw-*`. Layout uses the `mo-` classes, breakpoints are `@media (width >= 37.5rem)` literals and states are CSS selectors [`check:tailwind`; `docs/class-names.md`].
- The outer element of every app block carries `data-mo-app="<id>"`; the CMS adds it (`display: contents` when the view returns a fragment). The build rewrites every `.css` file of the app: selectors apply only inside `:where([data-mo-app="<id>"])`; a `--mo-…` property the app declares becomes `--mo-app-<id>-<name>`; `@keyframes`, `@property`, `@font-face` families and `@layer` names become `mo-app-<id>-<name>`; the rules go in the layer `mo-app`, the lowest [`lib/appCss.mjs`, `site/appCss.mjs`].
- `check:content` refuses: a rule on `:root`, `html` or `body`; a private custom property set or read from code; an attribute selector on `data-mo-app`; a `mo-` class the CMS does not have (`check:app-classes`). An app's own classes are plain (`.signup`), and the build scopes them. A CMS token is overridden on the block's outer element. `@import` in an app's CSS is not scoped.
- Every app uses the theme's parts by Material 3's names: `@theme/ui/AppBar`, `@theme/ui/TextFieldMenu`, `@theme/blocks/Panel`. `ListItem` has no `columns` prop.

### A promotion kind

A kind in `kinds.popups` has its part in `popups/View.tsx`. The CMS draws it inside `data-mo-app` on the site and in the editor. The part opens as the pop-up's dialog, or as the theme's modal bottom sheet when it exports `surface = 'bottom-sheet'`. `data-popup-off` and the event `popup:done` work on both; a script listens for `popup:open` on the part's `<dialog>` [owner, 24 Nov 2026].

### Slots, widgets, test page, inline blocks

- **Slot `versionSwitch`.** The first installed app that sets it draws the version switch of a page or post with waiting changes, with `VersionSwitchProps` (`src/VersionSwitch.tsx`). The core keeps at most two versions, `live` and `waiting` [`src/apps.ts`].
- **Widgets.** `widgets` in `defineApp`; the key is the part after the app id (`booking:today`). A `WidgetDefinition` (`src/widgets.ts`) has `label`, `hint`, `icon`, optional `settings` and `span` (`'full'` or `'column'`, nothing stored), and a required `component`, given `api`, `settings` and `editing` (true while a person arranges the start screen; the widget then renders). A widget shows only while its app is installed.
- **Test page.** `check-page.md` in the app's folder holds a page with the app's own blocks only; `check:screens` and `check:themes` load it in memory. Without it, blocks are inserted with default values and a warning names the app [`lib/appCheckPage.mjs`].
- **Inline blocks.** A block types in place when its `index.tsx` has `inline` (`InlineSpec`: `item`, `fields`, `icon` or `media`, `link` or `settings`, `blockSettings`, `texts`) and an `Inline.tsx` beside `View.tsx` that imports from `@morphemecms/cms/src/inline`. Only text is typed in place; icon, image, link, dates and choices stay in the sheet; `Add …` is a text button below the last item, shown while the block is active [`src/blocks.ts`; skill `developer`, *Inline editing first*].

### One active app

`ONE_APP_TYPES` lists the types that allow one active app: `redirects` and `links`, both of the category `seo`. Activating one deactivates the other, with a warning; the other keeps its folder, settings and data [`lib/appTypes.mjs`].

## Guidelines

- Raise `APP_API` when a change breaks an app written to the current one; then update this page, the store's `APP_APIS` and `THEME_API` together [skill `changesets`; `lib/contracts.mjs`].
- An app changes to the new way in its own repository; the CMS keeps no reader for an older one [CLAUDE.md, *No backwards compatibility, no fallback*].
- A name the CMS declares is never redeclared by an app; an app's private property is renamed by the build [`docs/css-tokens.md`].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: the contract is read from each site's `src/apps/<id>/` the same way, whoever wrote the app; a store app and a site's own app follow the same rules except `defaultLanguage`.
