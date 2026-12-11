# Apps

An app is a folder of code and data that adds blocks, settings, pages and editor parts to a Morpheme site without changing the CMS.

An app's `app.json`, in its folder `src/apps/events/`:

```json
{
  "name": "Events",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "event",
  "description": "Lists your upcoming events on any page.",
  "role": "plugin"
}
```

The app's id is its folder name, `events`.

## Install

- An app is installed from the store or written in the site's own `src/apps/<id>/` folder.
- `src/data/apps.json` lists the installed apps and the ones that are turned off. A new site has `{ "installed": [] }`, and a site with Events installed and turned off has `{ "installed": ["events"], "off": ["events"] }`.
- An app works on a new, empty site made from the starter. It never depends on one site's content.
- An app saves its own content types through Morpheme's saving interface, like the editor. See [Saving](data.md#saving).

## app.json

| Field | Required | Value |
| :--- | :--- | :--- |
| `name` | yes | The app's name. |
| `publisher` | yes | Who made it. |
| `license` | yes | An SPDX license, such as `MIT`. |
| `version` | yes | The app's version, in semver. |
| `morpheme` | yes | The Morpheme versions it works with, as a semver range. |
| `icon` | yes | A Material Symbols name. |
| `description` | yes | One sentence about what it does. |
| `role` | yes | `plugin` or `connector`. See [Roles](#roles). |
| `settings` | no | The settings form: its fields and their values. |
| `cookies` | no | The cookies it sets, with the setting that turns each on. |
| `csp` | no | The hosts it needs, per Content Security Policy directive. Connectors only. |
| `reads` | no | The site data its sandboxed code may read. See [Reads](#reads). |

An unknown field fails the check. The app's texts are in English, in its own language file.

## What an app adds

| Folder or file | Adds |
| :--- | :--- |
| `blocks/<type>/` | A block, with its markup and its editor form. Its data follows the [kinds of blocks](../foundations/data-model.md#kinds-of-blocks): a list of entries is an `ItemList` of `ListItem`s, like every list. |
| `pages/` | Pages on the site, such as `/events/`. |
| `hooks/<name>.ts` | Code the build runs in the sandbox, such as `page-colors`. |
| `after-build.ts` | Code the build runs once in the sandbox; it writes JSON files for the Worker. |
| `worker.js` | Routes under `/api/<id>/` on the site's Worker, and tasks it runs each hour. |
| `editor.ts` | The app's page in the editor, its widgets on the start screen and its slots. |
| `check-page.md` | A test page with each of the app's blocks, which the checks draw. |

An app draws with the theme's components, like `FilledCard`, and reads only the [design tokens](../foundations/design-tokens.md), like `--mo-sys-color-primary`. It uses no utility classes, and its CSS is scoped to its own blocks.

## Places and access

Each kind of code runs in one place, with one access level:

- **Sandboxed:** hooks and `after-build.ts` run in a sandbox with time, memory and output limits. They import only from their own folder and the CMS's public modules.
- **Full:** blocks, pages, `editor.ts` and `worker.js` run without a sandbox. The store accepts full code only from first-party publishers.

A failing app never fails the build. Its result is dropped, and the app's page in the editor shows the problem.

## Reads

Sandboxed code gets only the data it lists in `reads`:

| Scope | Gives |
| :--- | :--- |
| `pages` | The published pages and posts: `url`, `name` and their block types. |
| `pages.text` | The same, with each page's Markdown. |
| `cookies` | The site's cookie banner and cookie list. |
| `apps` | The active apps with their settings. |

## Roles

- A **plugin** has no outside access. It lists no host in `csp`, and its code may not fetch.
- A **connector** sends data to, or loads code from, an outside service. It lists every host in `csp`, and may call an MCP server and add an image source to the editor's image picker.

The site's Content Security Policy is built from the active apps' `csp`, so the browser refuses any host an app didn't list.

## One app of a type

Some types allow one active app, because two would collide, such as two apps for redirects. Activating a second one turns off the first, which keeps its folder, settings and data.

## Read more

- [Data](data.md): how the content a block shows is stored and saved.
- [Collections](collections.md): the blocks and the components that show their entries.
- [Design tokens](../foundations/design-tokens.md): the names an app's CSS reads.
- [Editor](editor.md): where an app's pages, widgets and settings appear.
- [CLI](cli.md): the commands that build the site and run the apps' after-build steps.

## Notes

- The `app.json` names above aren't the ones in the code yet. The check in `lib/appManifest.mjs` requires `api` (the contract version, `8`), `label`, `publisher`, `license`, `icon`, `hint`, and `version`, and takes `role` as optional
- The code also has a `csp.allowed` scope in `reads` (`READ_SCOPES` in `lib/appManifest.mjs`), which the table above doesn't list
- Today installing copies the app's folder into the site's repository in one commit, and the site's next build has it (`src/store.ts`). How an app is installed once content is in the site's database isn't decided yet
