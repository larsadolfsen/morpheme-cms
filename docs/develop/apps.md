# Apps

An app is a folder of code and data that adds blocks, settings, pages and editor parts to a Morpheme site without changing the CMS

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

- **Where it comes from:** you install an app from the store, or write it in the site's own `src/apps/<id>/` folder
- **The list:** `src/data/apps.json` lists the installed apps and the ones that are turned off. A new site has `{ "installed": [] }`, and a site with Events installed and turned off has `{ "installed": ["events"], "off": ["events"] }`
- **Any site:** an app works on a new, empty site made from the starter, and never depends on one site's content
- **Saving:** an app saves its own content types through Morpheme's saving interface, like the editor. See [Saving](data.md#saving)
- **Installing:** a person with the `apps` permission installs an app from the Appstore in the editor. An app is code, so installing it adds its folder to the site's code and deploys the site again through the [deploy interface](#the-deploy-interface). Then `morpheme setup` adds the app's settings row and any rows with fixed `@id`s that the app needs. See [CLI](cli.md)
- **Removing:** takes the app's folder out of the site's code and deploys again. The app's content is archived, not deleted, so installing the app again brings it back

## App content types

An app adds a content type, like `Recipe` or `Product`, by naming it in `contentTypes`. The CMS has no products of its own: a store app adds them, the way a recipe app adds recipes. Each document of the type is a row of its own, with a page at an address under the type's `path`, and the CMS gives it what a post has:

- **Editor:** a list of the type's documents, where a person makes, edits, and archives them
- **Drafts and publishing:** `Draft`, `Published`, and `Archived`, and scheduling, as for a post
- **Tags:** `keywords`, and the tag pages that list them
- **Search:** visitors find its published documents
- **Addresses:** a changed address keeps the old one in `previousUrls`, which redirects
- **Entries:** an entry in any list can [refer to](../foundations/data-model.md#references) one of its documents by `@id`

The app adds what's special to the type: its fields, like `recipeIngredient`, its blocks, like an ingredients list, and the page that shows a document, in `pages/`. Its fields use the schema.org type's names. Removing the app archives its documents, so installing it again brings them back.

## The deploy interface

Code reaches a site only through the deploy interface, the same way content reaches its service only through the storage interface. Morpheme defines its operations, and each host implements them:

| Operation | Does |
| :--- | :--- |
| `preview` | Deploys the site's code with a change, like a new app or theme, to a preview, and returns the preview's address |
| `publish` | Makes a preview the live site |
| `discard` | Removes a preview that wasn't published |

- **Only for code:** only a change to the site's code, like an app or a theme, is deployed. Content, settings, colors, and token values are saved through the storage interface and show within seconds, with no deploy. A draft of a page is previewed on the site itself, for a signed-in writer, with no deploy either
- **Who calls it:** the editor when you install or remove an app, and the MCP server's `save_app` and `save_theme`. None of them knows the host
- **An app's checks:** `preview` checks every installed app against the app contract, on every change to the site's code: a first install, an app's update, a change to the site's own app, and an update of Morpheme itself. The same checks run in `npm run check` and in the Appstore when an author publishes a version
- **A failed deploy:** when the code doesn't build or the host refuses it, `preview` says why, and the live site stays as it was
- **Who sees a failure:** whoever made the change. An Admin sees the reason in the editor, an assistant gets it in `save_app`'s result, a developer sees it in the deploy's output, and the Appstore refuses an author's version with the reason. When a Morpheme update no longer fits an installed app, the site keeps running the old version
- **Who may publish:** a person with the `apps` permission. A preview never changes the live site
- **Hosts:** Cloudflare is the first implementation. Running Morpheme on another host means implementing the storage interface and the deploy interface for it, and nothing else
- **Choosing the host:** the site's `src/site/config.ts` names it, like `deploy: 'cloudflare'`, next to its storage services. The CMS's own server side, on Cloudflare the site's Worker, calls the interface, and only the host's implementation knows how that host builds and publishes

## app.json

| Field | Required | Value |
| :--- | :--- | :--- |
| `name` | yes | The app's name |
| `publisher` | yes | Who made it |
| `license` | yes | An SPDX license, such as `MIT` |
| `version` | yes | The app's version, in semver |
| `morpheme` | yes | The Morpheme versions it works with, as a semver range |
| `icon` | yes | A Material Symbols name |
| `description` | yes | One sentence about what it does |
| `role` | yes | `plugin` or `connector`. See [Roles](#roles) |
| `settings` | no | The settings form: its fields and their values |
| `cookies` | no | The cookies it sets, with the setting that turns each on |
| `csp` | no | The hosts it needs, per Content Security Policy directive. Connectors only |
| `reads` | no | The site data its sandboxed code may read. See [Reads](#reads) |
| `contentTypes` | no | The content types the app adds, each a schema.org type with the address its pages start with, like `[{ "type": "Recipe", "path": "/recipes/" }]`. See [App content types](#app-content-types) |
| `private` | no | The private types and fields the app adds, like `{ "types": ["Reservation"], "fields": { "Person": ["telephone"] } }`. The storage interface keeps them from readers who may not see them. See [Public and private](../foundations/data-model.md#public-and-private) |

An unknown field fails the check. The app's texts are in English, in its own language file.

## What an app adds

| Folder or file | Adds |
| :--- | :--- |
| `blocks/<type>/` | A block, with its markup and its editor form. Its data follows the [kinds of blocks](../foundations/data-model.md#kinds-of-blocks): a list of entries is an `ItemList` of `ListItem`s, like every list |
| `pages/` | Pages on the site, such as `/events/` |
| `hooks/<name>.ts` | Code the build runs in the sandbox, such as `page-colors` |
| `after-build.ts` | Code the build runs once in the sandbox, which writes JSON files for the Worker |
| `worker.js` | Routes under `/api/<id>/` on the site's Worker, and tasks it runs each hour |
| `editor.ts` | The app's page in the editor, its widgets on the start screen and its slots |
| `check-page.md` | A test page with each of the app's blocks, which the checks draw |

An app draws with the theme's components, like `FilledCard`, and reads only the [design tokens](../foundations/design-tokens.md), like `--mo-sys-color-primary`. It uses no utility classes, and its CSS is scoped to its own blocks.

Blocks that aren't Material 3 components and that most sites don't need are apps, not part of the CMS. Price cards and testimonials are two of them.

## Places and access

Each kind of code runs in one place, with one access level:

- **Sandboxed:** hooks and `after-build.ts` run in a sandbox with time, memory and output limits. They import only from their own folder and the CMS's public modules
- **Full:** blocks, pages, `editor.ts` and `worker.js` run without a sandbox. The store accepts full code only from first-party publishers

A failing app never fails the build. Its result is dropped, and the app's page in the editor shows the problem.

## Reads

Sandboxed code gets only the data it lists in `reads`:

| Scope | Gives |
| :--- | :--- |
| `pages` | The published pages and posts: `url`, `name` and their block types |
| `pages.text` | The same, with each page's Markdown |
| `cookies` | The site's cookie banner and cookie list |
| `apps` | The active apps with their settings |

## Roles

- **Plugin:** has no outside access. It lists no host in `csp`, and its code may not fetch
- **Connector:** sends data to, or loads code from, an outside service. It lists every host in `csp`, and may call an MCP server and add an image source to the editor's image picker

The site's Content Security Policy is built from the active apps' `csp`, so the browser refuses any host an app didn't list.

## One app of a type

Some types allow only one active app, because two would collide, such as two apps for redirects. When you activate a second one, the first is turned off and keeps its folder, settings and data.

## Read more

- [Data](data.md), for how the content a block shows is stored and saved
- [Collections](collections.md), for the blocks and the components that show their entries
- [Design tokens](../foundations/design-tokens.md), for the names an app's CSS reads
- [Editor](editor.md), for where an app's pages, widgets and settings appear
- [CLI](cli.md), for the commands that build the site and run the apps' after-build steps

## What's missing

None.

## Open questions

None.
