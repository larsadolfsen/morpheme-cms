# App contract

The app contract is the set of rules between the editor and an app, numbered by version

The contract's version is `APP_API` in `lib/contracts.mjs`, and the store's catalog says which version each app is written to in its `api` field. `APP_API` is 9.

## App types with one active app

- **Type:** an app's `subcategory` is its type, like `redirects` and `links`, both under the category `seo`. An older app still has the category `redirects` or `links`, and the editor reads that as the same subcategory of `seo` (`categoryOf` in `lib/storeCategories.mjs`).
- **One active app:** a type allows only one active app when two apps of that type collide in code or data.
- **The list:** `ONE_APP_TYPES` in `lib/appTypes.mjs` lists those types. Today: the subcategories `redirects` and `links` of `seo`.
- **Activating a second one:** when you activate an app of such a type, the editor shows a warning and deactivates the other app of that type. Activate means install, or turn on the Enabled switch.
- **What it keeps:** the deactivated app keeps its folder, settings and data.
- **Every other type:** allows many active apps.

## Contract 4: app.json and the build sandbox

Contract 4 lets an app describe itself as data, and runs its build code in a sandbox. The app's folder name
under `src/apps/` is its name in code, like in `/api/<id>/`. Its permanent ID, which its settings follow, is in
[The app's ID](../docs/apps/overview.md#the-apps-id).

### app.json

Each app folder has one `app.json`.

| Key | Type | Required | Meaning |
|---|---|---|---|
| `identifier` | `app_` and 16 hex characters | in an app of the site's own | The app's permanent ID. An app from the store has its folder name instead. |
| `name` | string | yes | The app's name, in English. |
| `description` | string | yes | One sentence about what the app does. |
| `morpheme` | semver range | yes | The Morpheme versions the app works with, such as `"^1.0.0"`. The check reads its form only, and nothing compares it with the site's version yet. |
| `publisher` | string | yes | Who made the app. |
| `license` | SPDX string | yes | The app's license. |
| `thirdParty` | `{ name, license, url }[]` | no | Code or assets the app uses from others. |
| `icon` | Phosphor icon name | yes | The icon, such as `"Palette"`. |
| `applicationCategory` | string | no | The app's category. |
| `keywords` | string[] | no | Words that help find the app. |
| `version` | semver string | yes | The app's version, such as `"1.0.0"`. |
| `releaseNotes` | `Record<version, string>` | no | The release notes per version. |
| `screenshot` | `{ contentUrl, caption, shows, values? }[]` | no | Screenshots of the app; `shows` is a keyword, see "Screenshot keywords". |
| `settings` | `{ fields, values, example? }` | no | The settings fields and their values. |
| `kinds` | `Record<list, AppKind>` | no | The kinds of the lists, without `draw`. |
| `cookies` | `AppCookieDecl[]` | no | The cookies the app sets. |
| `csp` | `Record<directive, address[]>` | no | The addresses the app needs, per directive (`script`, `style`, `img`, `connect`, `frame`, `form`), each like `https://example.com` or `https://*.example.com`. The build refuses any other value. |
| `reads` | `ReadScope[]` | no | The site data the app may read. |

Rules:

- Each file in `hooks/` is a known hook.
- Each cookie's `when.setting` is a field in `settings.fields`. The form is `{ "setting": "<field name>" }`.
- Unknown keys fail the check.

### editor.ts and texts.json

- **`editor.ts`:** the app's code for the editor, with full access.
- **`texts.json`:** the app's texts in the other languages, under the keys of today's `texts.ts`.
- **Default language:** a store app needs en-US for every text. Other languages, da-DK included, are optional, and a missing one never warns or fails. A site's own app (in `src/apps/`, with no store record) may set `defaultLanguage` in `defineApp` (`"da-DK"`) and may have no en-US at all. The untranslated-texts warning and `check:content` list a text only when it lacks the app's default language, which is en-US when the app sets none.

### Screenshot keywords

Each entry of `screenshot` in an app's `app.json` says what its image shows, in `shows`:

| Keyword | Shows | Image file |
| :--- | :--- | :--- |
| `block:<type>` | one of the app's blocks | `<n>-block-<type>.jpg` |
| `kind:<list>:<n>` | variant `<n>` of its kind of a list (`0` without variants) | `<n>-kind-<list>-<n>.jpg` |
| `settings` | its settings, with made-up `values` | `<n>-settings.jpg` |
| `page` | its own page | `<n>-page.jpg` |

In the file name, `<n>` is the entry's place in the list, counting from 1. An unknown keyword is a build problem.

The old keywords `blok:<type>`, `slags:<list>:<n>`, `indstillinger` and `side` still work for one release <!-- language-ok: the deprecated words -->
(`DEPRECATED_SHOT_WORDS` in `lib/appShots.mjs`): they give the same image as the new ones. An image is found under
its new file name and, until the app's images are taken again with `npx morpheme app-screenshots`, under the old one
(`1-blok-<type>.jpg`). Change the keywords in the app, take the images again and delete the old files. The old <!-- language-ok: the deprecated words -->
keywords and file names are removed in the release after the apps are changed.

### Places

An app has four places, and the editor gives each place one access level.

| Place | `sandboxed` when | `full` when | `none` when |
|---|---|---|---|
| `build` | only `hooks/` and `after-build.ts` | `slots/`, `blocks/`, a folder of a kind, or `build.mjs` | no build code |
| `editor` | not used yet | `editor.ts` | no `editor.ts` |
| `worker` | not used yet | `worker.js` | no `worker.js` |
| `pages` | not used yet | a `script.ts` or a slot script | no such file |

- **`sandboxed`:** the code runs in the sandbox, with the limits below.
- **`full`:** the code runs without the sandbox. The store gives `full` only to first-party publishers.
- **`none`:** the place has no code.

### Reads

An app gets only the scopes it lists in `reads`.

| Scope | Shape the app gets |
|---|---|
| `pages` | `{ address, title, blocks: string[] }[]` of the published pages and posts |
| `pages.text` | the same, and `text` (Markdown) for each entry |
| `apps` | `{ id, version, settings, cookies, csp }[]` of the active apps |
| `csp.allowed` | `string[]`: the hosts the site owner allowed |

### Hooks

A hook is a file, `hooks/<place>.ts`. `page-colors` is the only hook today.

- **Input:** the page's address, images, settings, roles and the colors so far.
- **Helpers:** `pixels(image)` and `readable(colors)`.
- **Output:** `Colors` or `undefined`, checked as today.

### After-build

`after-build.ts` runs once for each build.

- **Input:** `{ settings, reads, build }`, where `build` is `{ commit, committed }`, the commit and its ISO time.
- **Helper:** `hash(text)` gives the SHA-256 of the text, in hex.
- **Output:** `{ files }`. Each name in `files` matches `^[a-z0-9-]+\.json$`, and there are at most 20 files.
- **Where the files go:** core writes each file to `dist/_apps/<id>/<name>`. The Worker serves these files to no one.

### Imports

An app file imports from its own folder, from `@app/self`, and from these three core modules, and nothing else:

- `@morphemecms/cms/lib/colors`
- `@morphemecms/cms/lib/dynamic-colors`
- `@morphemecms/cms/lib/hooks`

The generator's `dynamic` choice in `lib/dynamic-colors` is `source`, `variant` (one of M3's schemes, default `tonalSpot`) and `contrast`. A site that chose Custom (Primary, Secondary and Tertiary set itself) has `harmony: 'custom'`, `secondary` and `tertiary` instead of `variant`. `dynamicColors(dynamic, roles)` keeps its signature. A file of the older generator has a `harmony` (`analogous` and the others) and is read as Tonal spot from its `source`; `sourceLocked` and `kept` of older files are still read and ignored. A hook that reads `dynamic` must accept a `harmony` it does not know.

The version functions (`publish`, `schedule`, `unpublish`, `discard` and `saveDraft`, with a version id) are in `@morphemecms/cms/lib/versions.mjs`. An app's `editor.ts` has full access, so it imports them like any module. A hook or after-build step may not, because that module isn't one of the three above, and [server code](../docs/gateway/incoming.md#what-server-code-may-use) may not either.

### Public imports

Contract 8 lists what a theme or an app may import from `@morphemecms/cms`. The list is `PUBLIC_IMPORTS` in `lib/public-imports.mjs`, and this section carries the same list (`npm run check:imports` fails if they differ). 0.21.1 pre-builds the editor, and theme and app editor code is then built apart and meets the editor through an import map made from this list, so only these specifiers are there. Any other path of `@morphemecms/cms` (screens, `src/store`, `src/registry`, `pages/`, `worker/`), any `virtual:*` module and any deeper path into a standard block than the files named here is refused: `check:imports` names the file, the line, the specifier and the nearest allowed one, and the store does not offer an item that imports outside the list at contract 8. Adding a specifier later is additive; removing or moving one raises the contract.

A theme or an app also imports its own parts and data: `@theme/ui/…`, `@theme/blocks/…`, `@theme/components/…`, `@theme/layouts/…`, `@theme/editor/…`, `@site/…`, `@data/…`, `@app/self` and relative paths. They are not CMS modules and are not in the list. The theme's shared parts are there for an app block too, by Material 3's names: for example the divider (`@theme/ui/Divider`: `Divider`, `dividerClass`; the class `.mo-divider` with `.mo-is-inset`, `.mo-is-middle-inset` and `.mo-is-vertical`; the tokens `--mo-comp-divider-thickness` and `--mo-comp-divider-color`). A hook or an after-build step still imports only the three modules of *Imports*. A file in an app's `blocks/<type>/` imports no other block, so for it `@theme/blocks/<type>/…` and a standard block's own files (`src/standard/<type>/…`) are refused, although the lists here name them.

**The blocks' contract: the standard blocks' views and loaders, and the files that draw a block.**

- `@morphemecms/cms/src/standard/view`
- `@morphemecms/cms/src/standard/Block.astro`
- `@morphemecms/cms/src/standard/head`
- `@morphemecms/cms/src/standard/views`
- `@morphemecms/cms/src/standard/sites`
- `@morphemecms/cms/src/standard/load`
- `@morphemecms/cms/src/standard/appScope`
- `@morphemecms/cms/src/blocks`
- `@morphemecms/cms/src/inline`
- `@morphemecms/cms/src/standard/actionbar/view`
- `@morphemecms/cms/src/standard/actionbar/load`
- `@morphemecms/cms/src/standard/bottomsheet/view`
- `@morphemecms/cms/src/standard/bottomsheet/load`
- `@morphemecms/cms/src/standard/buttons/view`
- `@morphemecms/cms/src/standard/buttons/load`
- `@morphemecms/cms/src/standard/cardItems/view`
- `@morphemecms/cms/src/standard/cardItems/load`
- `@morphemecms/cms/src/standard/cardItems/logic.mjs`
- `@morphemecms/cms/src/standard/cards/view`
- `@morphemecms/cms/src/standard/cards/load`
- `@morphemecms/cms/src/standard/carousel/view`
- `@morphemecms/cms/src/standard/carousel/load`
- `@morphemecms/cms/src/standard/checklist/view`
- `@morphemecms/cms/src/standard/checklist/load`
- `@morphemecms/cms/src/standard/cookies/view`
- `@morphemecms/cms/src/standard/cookies/load`
- `@morphemecms/cms/src/standard/expand/view`
- `@morphemecms/cms/src/standard/expand/load`
- `@morphemecms/cms/src/standard/list/view`
- `@morphemecms/cms/src/standard/list/load`
- `@morphemecms/cms/src/standard/list/leading`
- `@morphemecms/cms/src/standard/popup/view`
- `@morphemecms/cms/src/standard/popup/load`
- `@morphemecms/cms/src/standard/posts/view`
- `@morphemecms/cms/src/standard/posts/load`
- `@morphemecms/cms/src/standard/steps/view`
- `@morphemecms/cms/src/standard/steps/load`
- `@morphemecms/cms/src/standard/table/view`
- `@morphemecms/cms/src/standard/table/load`
- `@morphemecms/cms/src/standard/video/view`
- `@morphemecms/cms/src/standard/video/load`
- `@morphemecms/cms/src/video`
- `@morphemecms/cms/src/buttons`
- `@morphemecms/cms/src/buttonsLoad`

**The gateway, for an app's server code.**

- `@morphemecms/cms/gateway`

**The editor's parts.**

- `@morphemecms/cms/src/apps`
- `@morphemecms/cms/src/ui`
- `@morphemecms/cms/src/when`
- `@morphemecms/cms/src/ask`

**Icons and texts.**

- `@morphemecms/cms/src/icon`
- `@morphemecms/cms/src/iconColor`
- `@morphemecms/cms/src/i18n`

**The site's files.**

- `@morphemecms/cms/site/site`
- `@morphemecms/cms/site/content`
- `@morphemecms/cms/site/images.mjs`
- `@morphemecms/cms/site/standardPages`
- `@morphemecms/cms/site/popups`
- `@morphemecms/cms/site/noindex.mjs`
- `@morphemecms/cms/site/social.mjs`
- `@morphemecms/cms/site/sections`
- `@morphemecms/cms/site/schema`
- `@morphemecms/cms/site/home`
- `@morphemecms/cms/site/format`
- `@morphemecms/cms/site/text`
- `@morphemecms/cms/site/templates`
- `@morphemecms/cms/site/seo`
- `@morphemecms/cms/site/pageColors`
- `@morphemecms/cms/site/motion`
- `@morphemecms/cms/site/consent`
- `@morphemecms/cms/site/categories`
- `@morphemecms/cms/site/apps`
- `@morphemecms/cms/site/defineSite.mjs`
- `@morphemecms/cms/site/tracking.client`

**Helpers.**

- `@morphemecms/cms/lib/motion`
- `@morphemecms/cms/lib/breakpoints.mjs`
- `@morphemecms/cms/lib/imageLoading.mjs`
- `@morphemecms/cms/lib/snackbar`
- `@morphemecms/cms/lib/sheet-stops.mjs`
- `@morphemecms/cms/lib/menuTypeAhead.mjs`
- `@morphemecms/cms/lib/inline`
- `@morphemecms/cms/lib/eyebrow.mjs`
- `@morphemecms/cms/lib/cookieCategories.mjs`
- `@morphemecms/cms/lib/blocks.mjs`
- `@morphemecms/cms/lib/text-sections.mjs`
- `@morphemecms/cms/lib/status.mjs`
- `@morphemecms/cms/lib/page-template.mjs`
- `@morphemecms/cms/lib/lead.mjs`
- `@morphemecms/cms/lib/enterKey.mjs`
- `@morphemecms/cms/lib/drawerKeys.mjs`
- `@morphemecms/cms/lib/drawer-swipe.mjs`
- `@morphemecms/cms/lib/crop.mjs`
- `@morphemecms/cms/lib/colors`
- `@morphemecms/cms/lib/dynamic-colors`
- `@morphemecms/cms/lib/hooks`
- `@morphemecms/cms/lib/versions.mjs`
- `@morphemecms/cms/lib/appDefinition.mjs`

### Limits

| Run | Time | Memory | Output |
|---|---|---|---|
| hook | 1000 ms | 64 MB | 256 KB |
| after-build | 30000 ms | 256 MB | 5120 KB |

### Problems

- **A failed result:** is dropped, and core lists it in `dist/_apps/_problems.json`.
- **The route:** `GET /api/apps/problems` gives that list to the signed-in editor.
- **In the editor:** the app's page shows the app's problems from the last build.
- **The build:** never fails because of an app.

Apps written to contract 2 or 3 build and run as before, and the editor shows each of their places as full access.

## Contract 5: `mcp`

Contract 5 is contract 4 with three more optional keys in `app.json`. Everything else is as in contract 4: the same files,
places, hooks and sandbox. Contracts 6 and 7 have the same keys: 6 changes only the names of the design tokens, 7 ends Tailwind (see below). The editor
reads contract 8 only (`APP_APIS` in `lib/contracts.mjs`; 8 has the same keys again).

| Key | Type | Required | Meaning |
|---|---|---|---|
| `mediaProviders` | `MediaProviderDecl[]` | no | Sources of images for the image picker; see "Media providers". |
| `hosts` | `string[]` | no | The hosts the app's Worker may call with `gateway.api.fetch`; see `docs/gateway/api.md`. |
| `mcp` | `{ server, auth, tools }` | no | The MCP server a connector calls. `server` is an https address, `auth` is `"oauth"`, `"token"` or `"none"`, `tools` lists the tools the app may call. |

Rules:

- `mcp.server` is https, with a host that is a name: no port, no user info, no IP address.
- `mcp.tools` is required and not empty. Each name matches `^[a-z0-9_-]+$` and is listed once.
- `mcp.auth: "token"` needs a settings field named `token` with `"secret": true`.
- An app is a connector when it has `mcp` or lists a host outside the site in `hosts` or `csp`, and a plugin otherwise (`roleOf` in `lib/storeCategories.mjs`). `app.json` never states it.
- A plugin's code outside the sandbox (`build.mjs`, `slots/`, `blocks/`, `script.ts`) may not use `fetch`, `WebSocket`, `XMLHttpRequest`, `connect` or `import()` of a URL. `npm run check:content` refuses it (`fullCodeProblems` in `lib/sandbox/bundle.mjs`). This scan stops mistakes, not a determined author, which is why `full` places are for first-party publishers only. Its `worker.js` has the stricter [server code check](../docs/gateway/incoming.md#what-server-code-may-use), as every app's has.
- The site's Content Security Policy is built from the active apps' `csp`. A plugin lists no host, so it adds none, and the browser refuses any load a plugin tries from another host.

### Media providers

A connector may add a source of images to the editor's image picker with the optional key `mediaProviders` (contract 5). It's
data only: a request template and a mapping. The Worker makes the requests, only to the hosts the app lists in `hosts`, and keeps the
site owner's key sealed in D1. The app has no code for it. The shape, the host rules, the credit saved with an image and the
checks are in `docs/superpowers/specs/2026-11-11-media-providers.md`.

## Contract 7: no Tailwind

In force since the Tailwind removal (batch T16 of `docs/superpowers/plans/2026-11-18-tailwind-batches.md`, released as 0.19.0).

Contract 7 is contract 6 without Tailwind. A theme or an app written to 7 uses no utility class (`flex`, `px-4`,
`medium:grid-cols-2`, `hover:underline`), no `theme()`, no `@theme`, no `@apply` and no `@source`, and no `--tw-*` custom
property. The CMS no longer builds them: such a class or rule does nothing, without a message. The text style is `mo-prose` and its opt-out is
`mo-is-not-prose` (they were `prose` and `not-prose`). A theme or an app writes layout with the `mo-` classes (`mo-row`, `mo-stack`, `mo-grid` …), breakpoints as
`@media (width >= 37.5rem)` literals and states as CSS selectors. No key or file of `app.json` changes.

`THEME_API` and `APP_API` were 7 and `APP_APIS` in `lib/contracts.mjs` was `[7]`, replacing 6; contract 8 replaces them in turn (below: `THEME_API` and `APP_API` are 8,
`APP_APIS` is `[8]`, and an app or theme written to 7 is refused with `The key "api" must be 8.`). The same held at 7 for an app written to 6: it was
refused with `The key "api" must be 7.` until its author published a new version. A published version is for ever, so it is
not rewritten. An app or a theme written to 6 that already uses no utility needs only its `api` number changed.

The migration, class by class, is `docs/tailwind-migration.md` and `docs/tailwind-migration-classes.md`.

## Contract 9: the editor's own folder

**The raise.** `APP_API` is 9 and `APP_APIS` in `lib/contracts.mjs` is `[9]`, replacing 8. `THEME_API` stays 8: no theme imports a specifier that changes. The editor reads contract 9 only, the store offers a CMS at 9 only apps written to 9, and an installed app written to 8 is refused until its author publishes a new version; a published version is not rewritten.

**The names in `app.json`.** `name`, `description` and `morpheme` replace `label`, `hint` and `api`, and the longer optional `description` is gone. An `app.json` that still has `api` is written to an older contract, and the check says which names to use. The store's catalog keeps its own `api`, `label` and `hint`. What else contract 9 changes is below.

### `reads` without `cookies`

An `app.json` with `"reads": ["cookies"]` is refused. The app's server code reads the published list with `gateway.storage.get({ id: 'cookieList' })` instead, always the current one, without a permission. An after-build step no longer gets the list, or whether the cookie banner is on.

### The app's server code

- **Signature.** `worker.js` exports up to three functions. None gets `env`, `ctx`, or tools:

  ```ts
  export default {
    async fetch(request: Request, context: AppContext): Promise<Response> {},
    async scheduled(context: AppContext): Promise<void> {},
    async task(task: { name: string; scheduledTime: string; data: unknown }, context: AppContext): Promise<void> {},
  }

  type AppContext = {
    mayEdit(): Promise<boolean>
    waitUntil(work: Promise<unknown>): void
    mcp: { call(tool: string, args?: object): Promise<unknown> }
    notify(message: { type: string; id: string; text: string; error?: boolean; to?: string }): Promise<void>
  }
  ```

- **The helpers.** See [What the code gets](../docs/gateway/incoming.md#what-the-code-gets). `task` runs what the app saved with `gateway.tasks`, and what `tasks` in its `app.json` has on a schedule. `fetch`, `scheduled`, and `task` each have 30 seconds. In `scheduled` and `task`, `mayEdit` answers `false`. Outside calls go through `gateway.api.fetch`.
- **Removed.** The `env`, `ctx` and `tools` arguments, and with them `tools.json`, `tools.github` and every binding. An app reads and saves content through `gateway.storage`, within the `permissions` in its `app.json`. See [Permissions](../docs/apps/permissions.md).
- **The request.** It arrives without `Cookie` and `Authorization`, and the answer is sent without `Set-Cookie`.
- **The build check.** `lib/serverCode.mjs` reads `worker.js`, `texts.ts` and every file they import. What server code may use is in [What server code may use](../docs/gateway/incoming.md#what-server-code-may-use). `npm run check:content` fails and names the file and line. In a build (`npm run build`, `npx morpheme ci-build`) it warns instead, writes `worker/apps.js` without that app, and the app's page lists why. An app in the site's own code (no `store.json`) written to an older contract doesn't stop the build either; its server code is left out.
- **Not a sandbox.** The code runs in the same Worker as the CMS. The check is a rule, not a lock.

### The app's editor folder

- **Editor-side files.** An app's editor pages and helpers live in the app's `editor/` folder, and `editor.ts` stays the entry beside it. These files run in the editor only, so they may import the editor's own parts.
- **Site-side files.** Every other file of the app (`blocks/*/View.tsx`, `load.ts`, hooks, after-build steps) may run on a site, so it never imports the editor's parts.
- **The check.** `check:imports` reads the folder: a specifier under `@morphemecms/cms/src/editor/` in a file outside `editor.ts` and `editor/` is refused, and names the file, the line and the specifier. Nothing under `src/editor/` is ever sent to a site.

### The editor's parts

- **Removed.** `@morphemecms/cms/src/ui` (the editor's wrappers of the theme's components), `@morphemecms/cms/src/ask` and `@morphemecms/cms/src/inline`. Nothing re-exports them.
- **Where a part went.** A part the theme has comes from `@theme/ui/…`, by Material 3's name. A part only the editor has comes from `@morphemecms/cms/src/editor/…`: the form fields, the empty and problem notes, the search-and-filter row and the colour picker. The list in *Public imports* names each one in the pull request that moves it, and the two lists stay equal.
- **Blocks typed in place.** An app no longer writes an `Inline.tsx`: the editor draws the site's block and types in it. See *Blocks typed in place*.

## Contract 8: scoped CSS

**The raise.** `THEME_API` and `APP_API` are 8 and `APP_APIS` in `lib/contracts.mjs` is `[8]`, replacing 7. The editor reads contract 8 only, the store offers a CMS at 8 only apps and themes written to 8, and an installed app or theme written to 7 is refused with `The key "api" must be 8.` until its author publishes a new version; a published version is not rewritten. Contract 8 has contract 5's keys. What it adds is in this section and below: scoped CSS (an app's own classes are plain names, `check:app-classes`), a promotion kind in the app's scope that opens as a dialog or a bottom sheet, Material 3's names with no alias (`check:m3-names`), and the public imports (`check:imports`).

Spec: `docs/superpowers/specs/2026-11-20-scoped-app-css-design.md`. The outer element of every app block carries `data-mo-app="<id>"` (the CMS puts it on the element
the view returns, so no element is added to the page's flow; a view that returns a fragment or nothing of its own gets one that takes no space, `display: contents`; the app does not write it and cannot remove it). From the contract that raises `SCOPED_CSS_FROM_API` (8, `lib/appCss.mjs`), the build
rewrites every `.css` file in `src/apps/<id>/`, on the site and in the editor (`site/appCss.mjs`):

- every selector applies only inside the app's own blocks (`:where([data-mo-app="<id>"])` before it: the build targets Firefox 114 and Safari 16.4, which lack `@scope`; `APP_CSS_MODE` switches to `@scope` when the target moves);
- a `--mo-…` custom property the app declares that is not the CMS's is renamed `--mo-app-<id>-<name>`, where it is declared and where it is read in the app's CSS;
- the app's `@keyframes`, `@property`, `@font-face` families and `@layer` names are renamed `mo-app-<id>-<name>`;
- the rules go into the layer `mo-app`, the lowest layer, below the theme's parts.

An app written to an older contract keeps its global CSS. `npm run check:app-css -- --report` lists what the build would rename in each app, and what the contract refuses.

**What the check refuses** (`check:content`, from an app written to 8; one line with the file and line, shown on the app's page):

- a rule on `:root`, `html` or `body` (style the app's own elements; a CMS token is overridden on the block's outer element, `docs/apps/components.md`, "Override a token for a block");
- a private custom property set or read from code (`style` objects, `setProperty`, `getPropertyValue`, a `var(--mo-…)` string in `View.tsx` or `script.ts`), because the build renames CSS only;
- an attribute selector on `data-mo-app`;
- a color, type, shape, spacing, elevation or motion value of the app's own, in any `.css` file or `.astro` `<style>` block: take it from a `--mo-` token. A `var()` fallback counts, and so does a value in a custom property that one of these properties reads. Layout stays the app's own: `0`, `auto`, percentages, `fr`, aspect ratios, widths, heights and positions, as do border and outline widths, `transparent`, `currentColor`, system colors, `inherit` and `linear`. A token override follows the same rule by what the token sets, so a column count or a width token takes the app's own number;
- a `mo-` class the CMS does not have, in the app's code or CSS (`scripts/check-app-classes.mjs`, `npm run check:app-classes`; one line with the class, the file and the line). An app's own elements take plain class names, which the build scopes to the app (`.signup`, not `.mo-signup`); only the CMS's classes keep `mo-`. The CMS's classes are the `mo-` names written in its own CSS and code (`theme/`, `src/`, `defaults/`, `lib/`);
- a block (`blocks/<type>/`) with a script or a listener for a click or key, a button, field, form or dialog of its own, an import of another block, also one of the CMS's, or an SVG in its code or folder (it names its icon, and the icon component draws it); and a rule in the app's CSS on the inside of a component (`scripts/check-blocks.mjs`; `docs/develop/blocks.md`, "Build from components"). Placing a component, its size and position, and setting its tokens stay allowed. This rule holds for every app, also one written to an older contract

**What the developer sees.** The source keeps the plain names; the browser's tools show the renamed ones (`--mo-app-shop-gap`, `mo-app-shop-fade`) and the selectors with `:where([data-mo-app="shop"])` before them. Two apps may use the same class, custom property and keyframes names without touching each other. A `@import` in an app's CSS is not scoped: put the rules in the app's own files. A `<style>` or `<style is:global>` block in an app's `.astro` file is not scoped either (the build rewrites `.css` files only); `check:content` still refuses a rule on `:root`, `html` or `body` in it, and the report lists the block. The developer guide (0.22.1) takes this section over.

### Contract 8: an app's promotion kind

An app adds a kind of promotion (`kinds.popups` in its `index.ts` or `editor.ts`; its part is `src/apps/<app>/popups/View.tsx`, taken on the site by `theme/components/Popup.astro` and drawn in the editor by the app's `part` or `draw`). The kind is a promotion block like the others, drawn with the CMS's own classes.

- **In the app's scope.** The CMS draws the part inside `data-mo-app="<id>"` on its outer element, on the site (`PopupView.tsx`, `PopupSheet.tsx`) and in the editor (`scopedKinds` in `src/apps.ts`: the part's `View` and the kind's `draw`), so the build's scoped CSS applies to it, as it does to an app's blocks, and reaches nothing else.
- **The surface.** A kind opens as the pop-up's dialog (the default) or as the theme's modal bottom sheet (Material 3, `theme/ui/BottomSheet.tsx`). The part says which: `export const surface = 'bottom-sheet'` in `popups/View.tsx` (`'dialog'` is the default); the app passes the same in `part: { View, viewOf, surface }` for the editor's drawing. No key or file of `app.json` changes. The CMS draws the sheet, its handle, its close button and its closing (`bottomSheet()` in `theme/ui/bottomSheetControl.ts`: the scrim, Escape and the drag close it); the app gives only what is inside. A sheet opens only when a button opens it: a button's *Open promotion*, or a button that books (`data-open="booking"`), which opens the first sheet of the page; never by itself, so it has no trigger.
- **What stays.** `data-popup-off` (an element in the part: the kind cannot be shown without its settings) and the event `popup:done` (the visitor is done: not shown again) work on both surfaces.
- **What goes.** A kind without a part no longer shows itself through `slots/` (Calendly's booking sheet in `slots/body-end.astro`): from contract 8 a kind has a part, and an app written to 7 is not loaded.
- **Scripts.** A part that needs a script (Calendly's widget loader) listens for the event `popup:open`, which the CMS sends to the part's `<dialog>` each time it opens, on both surfaces (`part.closest('dialog')`), and sends `popup:done` to it when the visitor is done.

**A theme's private custom property** is `--mo-theme-*` (`docs/css-tokens.md`); it is not renamed, and only files in the theme's own folder declare or read one (`check:content`, so `check:themes`).

## Contract 6: the design tokens' names

Contract 6 renames every design token that is not Tailwind's to Material 3's pattern: `--mo-ref-*`, `--mo-sys-*` and
`--mo-comp-<component>-*`. The old names stop working with no alias, so a theme or an app that writes one, in CSS or in a
a Tailwind class that holds a `var()` of one, must use the new one. `docs/theme-token-files.md` has the folders and the table of
every old and new name. No key or file of `app.json` changes.

From contract 6 the editor read contract 6 only (`APP_APIS` was `[6]`): an app or a theme written to 4 or 5 was not offered, and an installed one
was refused with `The key "api" must be 6.`, until its author publishes a new version that uses the new names. A published version is for
ever, so it is not rewritten.

## Contract 3: `@app/self`

Contract 3 adds one module, so an app file can import the id of its own folder.

```ts
import self from '@app/self';

self.id; // 'app_a030dfba69793996'
```

- `self.id` is the folder name under `src/apps/`. Apps from the store have a store id such as `app_a030dfba69793996`. An app a site made itself, and an older store copy, keep a plain name such as `cookiescanner` or `mobilepay`.
- Use `self.id` where the app needs its own id. Don't write the folder name in the code.
- Only files under `src/apps/<id>/` can import `@app/self`. Any other file fails the build with `@app/self is only for app files: <path>`.
- The Vite plugin is `appSelf` in `site/appSelf.mjs`. The types are in `src/editor/shell/virtual.d.ts`.

## Contract 2

Apps written to contract 2 build and run as before. Contract 3 only adds `@app/self`.

## The theme's UI components by name

An app draws with the theme's parts (`@theme/ui/…`, `@theme/blocks/…`), by Material 3's names. The app bar is `@theme/ui/AppBar`, with no old
alias. One part has a new name and keeps the old one as an alias until a later `THEME_API` removes it, so an app or a theme written with it works as before.

| Import (Material 3's name) | Old name, kept as an alias | Material 3 |
| :--- | :--- | :--- |
| `@theme/ui/TextFieldMenu`: `TextFieldMenu`, `textFieldMenuClass`, `TextFieldMenuOption` | `@theme/ui/ExposedDropdownMenu`: `ExposedDropdownMenu`, `exposedDropdownMenuClass`, `ExposedDropdownMenuOption` | Material 3's menus page now calls both kinds of dropdown a menu, and its text fields page names the text field's own menu |
| `@theme/blocks/Panel` | — | An outlined card; the name Panel stays |

### Removed prop

The update rewrites this in the site's own themes and apps (`lib/migrate-code.mjs`). A store item is never rewritten: its publisher releases a version written to contract 8. `ListItem` keeps Material 3's slot names (`leadingIcon`, `leadingIconSelected`, `leadingAvatar`, `leadingImage`, `leadingVideo`, `leadingMedia`, `trailingIcon`, `trailingSupporting`, `trailing`, as its list tokens name them), and `Card` has no renamed prop.

| Component | Old prop | New |
| :--- | :--- | :--- |
| `ListItem` (`@theme/ui/List`) | `columns` | removed (a bare `columns` is dropped; `columns={expr}` stops the update and names the line) |

A theme that draws its own bar does it in `ui/AppBar.tsx`. A theme that draws its own menu still does it in
`ui/ExposedDropdownMenu.tsx` while the alias stays; the new name leads to the theme's file, else the standard theme's.

## Slots

An app may draw a part of the editor's own screens in place of the core's. `slots` is an optional field of the app (`AppDefinition` in `src/apps.ts`, or in `editor.ts`). It does not change the contract number, and an app without `slots` works as before. A slot is a `full` editor place, like `tabs`, so for first-party apps.

- `versionSwitch`: the switch at the top of a page or post that has changes waiting, which the core draws as `Live` and `Scheduled` (`src/VersionSwitch.tsx`). The first installed app that has it is drawn instead. With none, the core's is drawn.
- The component is given `VersionSwitchProps` (`src/VersionSwitch.tsx`): `entry` (`path`, `collection`, `title`, `post`), `versions` (the page file `live` first, then each waiting version: `id`, `state` and `publishAt`, a moment like `2027-01-01T08:00:00Z`), `editing` (the id being edited), `busy`, `onEdit(id)`, and the four functions `publish(id?)`, `schedule(at | null, id?)`, with the same kind of moment, `unpublish()` and `discard(id?)`.
- The core keeps at most two versions, `live` and `waiting`. The functions take any version id (a plain slug); a file for another id is `src/drafts/<collection>/<page>/<id>.md` (`lib/versions.mjs`).

```ts
export default defineApp({
  // …
  slots: { versionSwitch: VersionList },
});
```

## Widgets

An app may add widgets to the editor's start screen. `widgets` is an optional field of the app (`AppDefinition` in `src/apps.ts`). It does not change the contract number: `APP_API` stays as it is, and an app without `widgets` works as before.

- A widget answers one question about the site, in a card. Each person places, orders and sets up their own widgets.
- The key in `widgets` is the part after the app id. The full id of a widget is `<appId>:<key>`, such as `booking:today`.
- A widget is a `WidgetDefinition` (`src/editor/data/dashboard/widgets.ts`): `label`, `hint`, `icon`, an optional `settings` (made with `defineSettings`, per placed widget), an optional `span` and a `component`.
- `span` is the width of the widget's card on the start screen's grid (the theme grid, `docs/theme-grid.md`). It is optional and an app can set it; the CMS's own widgets leave it out. There is no setting for it in edit mode and nothing is stored for it.
  - Left out: the card is full width on a phone (under 600 dp) and one column from 600 dp, as every card was before `span` existed.
  - `'full'`: the card goes across all the columns at every size.
  - `'column'`: the card takes one column at every size, half the width on a phone, where the start screen has two columns. Two `'column'` widgets in a row sit side by side; a card of one column is narrow (about 160 px on a phone), so use it only for a widget that reads well that narrow: a number, a short status, a few short lines.
  - Cards pack down the columns in their order, each under the one above with only the gutter between them, so a full width card splits the columns above it from the ones below it.
  - `span` is optional, so `APP_API` and `THEME_API` stay as they are and an app without it works as before.
- The `component` is required. The check before the build fails with `src/apps/<app>/index.ts: The widget "<key>" has no component.`
- The component is given `WidgetProps`: `api` (asks the app's own addresses in the site's Worker, as an app page does), `settings` (the values of the placed widget) and `editing` (true while the person arranges the start screen; the widget then renders, never null).
- A widget with nothing to say may render nothing when `editing` is false.
- A widget shows only while its app is installed.

```ts
export default defineApp({
  // …
  widgets: {
    today: { label: 'Bookings today', hint: 'Who comes today', icon: CalendarCheck, component: Today },
  },
});
```

## The app's test page

An app with blocks can bring a test page: `check-page.md` in the app's folder, next to `app.json`. It is a page in the site's own format (front matter with a `title`, then the app's blocks as the editor writes them, `<div data-block="<type>" data-props="…"></div>`) that holds each block of the app with valid props, so the checks draw the blocks as the author intends. It's a page, not a key in `app.json`, because the block markup is the one the editor and the site already read and write (`lib/blocks.mjs`), so the author can copy it from a page saved in the editor. A key would need a second schema, and `app.json` fails on unknown keys.

- `check:screens` and `check:themes` (which runs the screens with each theme) load each installed app's test page as a temporary page that exists only in the run's memory (the texts the editor is given). It is never a file in the site's folder, never saved to the site's repository and never published. Every failure is reported under the app's name (`app <id> (check-page.md): …`). Core blocks keep the system's own test page; a theme has none.
- The page may hold only the app's own blocks (the folders in `blocks/` with an `index.tsx`). A block of another type, a missing front matter or a page with no block fails the check under the app's name. A block of the app that the page leaves out only gets a warning.
- An app with blocks and no `check-page.md` is not broken by that: its blocks are inserted with their default values, and the run prints a warning that names the app (`warning: app <id>: no check-page.md …`).
- The file is optional and nothing that exists changes meaning, so it needs no step in `APP_API` (it stays as it is; an addition is not a break). The code is `lib/appCheckPage.mjs`.

## Blocks typed in place (`inline`)

You can type a block where it stands in the text, instead of filling it in a sheet. The editor's standard blocks List and Cards are the first. A block opts in with `inline` in its `defineBlock` (`InlineSpec`, `src/blocks.ts`); an app's block (`src/apps/<app>/blocks/<type>/index.tsx`) is defined with the same `defineBlock`, so the definition is the same. The plan is in `docs/superpowers/specs/2026-11-12-inline-block-editing-design.md` (row *An app's blocks*) and `docs/superpowers/plans/2026-11-12-inline-block-editing.md`.

From contract 9 an app's block does not opt in: the editor draws the site block, with the app's `View.tsx`, and types in it. The app writes no `Inline.tsx`, and `@morphemecms/cms/src/inline` is gone. A block with `inline` keeps its card that opens the sheet, so it can always be filled in.

An app block's `inline` names the props the block stores: `item` is `itemListElement`, and each of `fields` is a path in an entry, like `item.name`.

The demo has a working example: the app `demo/src/apps/inline-example/` and its block `tickets` (`index.tsx` with `inline`, `View.tsx`, `viewOf.ts`, `load.ts`). `check:screens` opens it on a phone (375 px) and a computer (1280 px) and types in it.

This opens nothing to the sandbox. A block is a `full` place that runs in the editor, as `View.tsx` does; hooks and after-build steps still import only the three modules of *Imports*, and the sandbox that runs them (QuickJS) is unchanged. It is not a change of contract: no key and no file an app has today changes meaning, so `APP_API` stays as it was and apps written to it work as before. (`APP_API` rises only when an app written to the one before stops working, as it does in contract 9 for the editor's parts.)

### The definition

```ts
inline: {
  item: 'items',            // the name of the list field that holds the items
  fields: ['title', 'text'], // the typed fields of an item, in the order the cursor goes
  icon: 'icon',             // the field picked in the icon slot (or `media: [...]` for a card's media)
  link: 'href',             // the field picked in the link slot (or `settings: [...]`)
  blockSettings: false,     // true when the block has settings besides its items: its menu keeps Edit
  texts: { addAbove, addBelow, link, row, settings, icon }, // the toolbar's and the item's words, in the editor's language
},
```

A standard block's markup is a component in `src/inlineViews.tsx`, built on the shared parts (`src/InlineItems.tsx`), and the block adds one entry to `inlineBlocks` in `scripts/editor-screens.mjs` so `check:screens` opens it on a phone.

### Worked example: List

`src/standard/list/index.tsx` has the items in `items` (each with `icon`, `title`, `text` and `href`) and says:

```ts
inline: {
  item: 'items',
  fields: ['title', 'text'],
  icon: 'icon',
  link: 'href',
  texts: { addAbove: t.blocks.list.addAbove, addBelow: t.blocks.list.addBelow, link: t.blocks.list.link,
           row: t.blocks.list.row, settings: t.blocks.list.rowSettings, icon: t.blocks.list.icon },
},
```

So the heading and text of each row are typed in place, the icon and the link are slots, and `src/InlineList.tsx` (registered as `list` in `inlineViews`) draws the rows as the site draws them.

### Rules every block follows

- Only text is typed in place. Everything that is not text (icon, image, link, dates, choices) stays in the sheet.
- The block has no label or heading in place: a heading above the block is the text's own.
- Only the active item shows its empty fields; the others show their live look.
- `Add` (for example `Add list row`) is a text button below the last item, shown only while the block is active.
- Words follow the word-choice rules (short, active verbs), in English first with the Danish in `i18n/da-DK/`.

## What's missing

- Sandboxed code in the `editor`, `worker` and `pages` places, which is not used yet.

## Open questions

None.
