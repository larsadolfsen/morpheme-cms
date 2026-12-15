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
- **The list:** `src/data/apps.json` lists the installed apps and the ones that are turned off. A new site has the four preinstalled apps, `{ "installed": ["blog", "redirects", "link-checker", "cookie-banner"] }`, and a site that also has Events, turned off, adds `"events"` to `installed` and `"off": ["events"]`
- **Preinstalled:** every new site has the [Blog](../apps/blog.md), [Redirects](../apps/redirects.md), [Link checker](../apps/link-checker.md), and [Cookie banner](../apps/cookie-banner.md) apps. Like every app, each can be replaced or removed. What they build on is [core](#core-and-apps)
- **Any site:** an app works on a new, empty site made from the starter, and never depends on one site's content
- **Saving:** an app saves its content through Morpheme's saving interface, like the editor. See [Saving](data.md#saving)
- **Installing:** a person with the `apps` permission installs an app from the Appstore in the editor. An app is code, so installing it adds its folder to the site's code and deploys the site again through the [deploy interface](#the-deploy-interface). Then `morpheme setup` adds the app's settings row and any rows with fixed `@id`s that the app needs. See [CLI](cli.md)
- **Removing:** takes the app's folder out of the site's code and deploys again. The app's content is archived, not deleted, so installing the app again brings it back

## Content types from apps

Pages are built in. Every other content type comes from an app, like posts from the [Blog](../apps/blog.md) app, or recipes, events, or products: all the items of one schema.org type, each with the same fields. The CMS has no products of its own.

- **Items:** each item is a row of its own, with `Draft`, `Published`, and `Archived`, scheduling, tags, and search, as for a post
- **Pages:** optional. A content type with a `path`, like `/recipes/`, gives each item a page at its own address, and a changed address keeps the old one in `previousUrls`, which redirects. Team members can be a content type with no pages
- **Showing it:** any entries block [reads its entries](blocks.md#read-entries) from the content type, or from one of its [collections](../foundations/content-types.md#collections-categories-and-tags), as cards, a list, a carousel, or a table. That block is a dynamic list. An entry in any list can also [refer to](../foundations/data-model.md#references) one item by `@id`
- **Editor:** each content type has its own screen, where a person makes, edits, and archives its items
- **Stored entries:** a block's own entries, typed in on the page, need no content type

### Types come from the catalog

Each content type comes from Morpheme's catalog of definitions, so a type works the same way on every site and in every app. A definition is built from schema.org and holds:

- **The type:** like `Recipe`
- **The fields the form shows:** like `name`, `image`, `recipeIngredient`, and `cookTime`, with schema.org's names
- **Pages:** whether its items get pages, and the address they start with

A new version of a definition can add fields, but never drops or renames one, so no site loses data.

- **Extra fields:** a field the type's schema.org type doesn't have is defined once for the content type, with a name and a type, the way Shopify defines metafields. Each item stores only its value, as a `PropertyValue` in `additionalProperty`, with a `propertyID` that names the definition
- **Subtypes:** a type can have subtypes, like a product that's a computer, which keep its fields and add their own

### Who installs a content type

- **An app:** names the content types it needs in `contentTypes` in its `app.json`, like `[{ "type": "Event", "path": "/events/" }]`. Installing the app installs the content type
- **The owner:** the Content types app, from the Appstore, lets a person with the `apps` permission install any type from the catalog, and add more of the type's schema.org fields
- **Once per type:** a content type is installed once. When a second app names the same type, it uses the one that's there, so two apps never hold two versions of products
- **Removing:** a content type stays while an installed app or the Content types app still names it. Then its items are archived, not deleted, so installing it again brings them back

An app adds what's special to a content type, like an ingredients block or a checkout, and never a version of the type of its own.

## Small apps

Each app does one job, like a sitemap, redirects, a cart, or a checkout. A small app is easy to keep up to date, to check, and to replace.

- **Through content types, not each other:** apps work together through the content types they share. A cart and a checkout both read the products, so neither needs the other's code
- **Needs:** an app that can't work without another names it in `requires`, like a checkout that needs a payment app, and the Appstore installs both
- **Bundles:** the Appstore offers a bundle, like a shop, that installs a set of apps in one step. Each app in it is installed on its own, so you can turn one off or replace it, and the rest keep working
- **Jobs:** an app names its job in `job`, like `checkout`. Morpheme's list of jobs says how many apps may do each one at a time:

| Job | Active apps | Example |
| :--- | :--- | :--- |
| One app | One | A checkout, redirects, a sitemap |
| Several apps | Any number | Payment methods, like a card and a bank transfer, and [backup destinations](#a-backup-destination), like Dropbox |

- **Replacing:** when a job takes one app and you activate another, the one before is turned off and keeps its folder, settings, and data
## Core and apps

What other apps build on is Morpheme's core, and everything else is an app:

| Core | Apps build on it, like |
| :--- | :--- |
| Files and media records | A stock photo library, a form upload, a digital asset manager |
| Forms and messages | Email for new messages, a form upload |
| Content types, templates, collections, tags, and filtering by tag and category | Blog, a recipe app, a shop |
| Cookies: the list of each app's `cookies`, the cookies a scanner adds to it, and the visitor's consent | A cookie banner, a cookie scanner that finds cookies no app listed |
| Search | Every content type, whose items it finds |
| The sitemap | Every content type with pages, whose pages it lists |
| Redirects from `previousUrls` | A redirects app that shows and edits them |

- **Core can't be removed,** because apps depend on it. Where it stores or sends something, it does so through an interface with one implementation per service, like files on R2 or S3
- **Every app can be removed,** the preinstalled ones too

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

## The sign-in interface

People sign in to the editor and the MCP server only through the sign-in interface. A proven provider checks who they are, and Morpheme never keeps passwords. Morpheme defines the operations, and each provider implements them:

| Operation | Does |
| :--- | :--- |
| `start` | Sends the person to the provider to sign in |
| `finish` | Takes the provider's answer, and returns the provider's user ID and the person's email |
| `signOut` | Ends the session |

- **Morpheme keeps the rest:** it finds the `Person` whose `identifier` is the provider's user ID, and that person's `role` decides what they may do. See [Roles](../foundations/content-types.md#roles)
- **Session:** a cookie that only the CMS's server side can read, so the browser never holds the provider's token
- **Providers:** GitHub is the first implementation. Another provider, like Google, or passkeys, is a new implementation, and nothing else in the CMS changes
- **Passkeys:** a provider can check a passkey instead of sending the person elsewhere. Its `start` asks the browser for the passkey, and its `finish` returns the passkey's user ID and the person's email, so roles work the same
- **Choosing the provider:** the site's `src/site/config.ts` names it, like `signIn: 'github'`, next to its host and storage services. The provider doesn't depend on the host, so any provider works on any cloud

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
| `settings` | no | The settings form: its fields and their values. A field with `secret: true` holds a credential. See [A backup destination](#a-backup-destination) |
| `cookies` | no | The cookies it sets, with the setting that turns each on |
| `csp` | no | The hosts it needs, per Content Security Policy directive. Connectors only |
| `reads` | no | The site data its sandboxed code may read. See [Reads](#reads) |
| `job` | no | The one job the app does, from Morpheme's list of jobs, like `checkout` or `payment-method`. The list says whether one app or several may do it at a time. See [Small apps](#small-apps) |
| `requires` | no | The ids of the apps it can't work without, like `["payment"]`. See [Small apps](#small-apps) |
| `contentTypes` | no | The content types it needs, each a type from the catalog and, for pages, their address, like `[{ "type": "Event", "path": "/events/" }]`. See [Content types from apps](#content-types-from-apps) |
| `private` | no | The private types and fields the app adds, like `{ "types": ["Reservation"], "fields": { "Person": ["telephone"] } }`. The storage interface keeps them from readers who may not see them. See [Public and private](../foundations/data-model.md#public-and-private) |

An unknown field fails the check. The app's texts are in English, in its own language file.

## What an app adds

| Folder or file | Adds |
| :--- | :--- |
| `blocks/<type>/` | A block, with its markup, its editor form, and the templates it may go on or is required on. See [Where a block may go](blocks.md#where-a-block-may-go). Its data follows the [kinds of blocks](blocks.md#kinds-of-blocks): a list of entries is an `ItemList` of `ListItem`s, like every list |
| `pages/` | The [templates](../foundations/content-types.md#templates) it adds: an item template and a collection page for each content type with a `path`, like `/events/`, and pages it needs once, like a checkout. Installing the app adds them as pages you edit in the editor |
| `hooks/<name>.ts` | Code the build runs in the sandbox, such as `page-colors` |
| `after-build.ts` | Code the build runs once in the sandbox, which writes JSON files for the Worker |
| `worker.js` | Routes under `/api/<id>/` on the site's Worker, and tasks it runs each hour |
| `editor.ts` | The app's page in the editor, its widgets on the start screen and its slots |
| `check-page.md` | A test page with each of the app's blocks, which the checks draw |

An app draws with the theme's components, like `FilledCard`, and reads only the [design tokens](../foundations/design-tokens.md), like `--mo-sys-color-primary`. It uses no utility classes, and its CSS is scoped to its own blocks.

Blocks that aren't Material 3 components and that most sites don't need are apps, not part of the CMS. Price cards and testimonials are two of them.

### A side sheet from an app

An app can open its own [modal side sheet](../components/side-sheet/modal.md), such as a shop's cart that opens from the right. The app's `editor.ts` registers the sheet with a name and the app's block that fills it. The app also adds a Button block that a writer places in the header's trailing slot, and the button opens the sheet. The sheet is the theme's side sheet, so the app adds no component. On a compact window only one modal is open at a time: opening the cart closes the menu, and the other way round. The menu stays the navigation rail, which opens from the side its `openFrom` names.

### A backup destination

An app with the job `backup-destination` stores the site's [encrypted exports](backups.md#encrypted-exports) in a service of its own, like Dropbox, S3, or a server. It plugs in the way a sign-in provider does: Morpheme defines the operations, and the app implements them in its `worker.js`.

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `put` | An archive's name and its encrypted bytes | Done |
| `list` | Nothing | The archives, as [restore points](backups.md#the-backup-interface) |
| `get` | An archive's name | Its encrypted bytes |
| `delete` | An archive's name | Done. Called when `backupsKept` is passed. An app that can't delete says so, and its old archives stay |

A Dropbox app's `app.json`, in `src/apps/dropbox-backup/`:

```json
{
  "name": "Dropbox backup",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "cloud_upload",
  "description": "Saves the site's encrypted backups to Dropbox.",
  "role": "connector",
  "job": "backup-destination",
  "csp": { "connect-src": ["https://api.dropboxapi.com", "https://content.dropboxapi.com"] },
  "settings": {
    "fields": [{ "name": "refreshToken", "type": "text", "secret": true }]
  }
}
```

- **Only encrypted archives:** the CMS encrypts the export before it calls `put`, so the app and its service never see a document, a file, or the key. A hook of another app can't read them either
- **Private credentials:** an app's settings are private documents. A field with `secret: true` shows in the editor only as set, never reaches a browser, and is left out of the `apps` [read scope](#reads). Only the app's own `worker.js` reads it
- **Least privilege:** the app asks its service for the narrowest scope that works. For Dropbox that's a folder of its own, `Apps/Morpheme Backups/`, never the whole account. Where a service can make a credential that only adds files, like an S3 or R2 token that can write and can't read or delete, the app uses it, and the bucket's lock keeps what's written. Where it can't, as with Dropbox, the encryption keeps the archives private, and the service's own file history is the protection against deletion
- **Hosts:** the app lists each host it calls in `csp`. It has a `worker.js`, which is full code, so the store accepts it only from a first-party publisher
- **Several at once:** a site can run any number of destinations, like Dropbox and a bucket of its own, so losing one account never loses every copy
- **Failing:** a destination that fails never fails a save or an export to the others. **Settings › Backups** shows which one failed and when it last worked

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
| `apps` | The active apps with their settings, without the fields marked `secret` |

## Roles

- **Plugin:** has no outside access. It lists no host in `csp`, and its code may not fetch
- **Connector:** sends data to, or loads code from, an outside service. It lists every host in `csp`, and may call an MCP server and add an image source to the editor's image picker

The site's Content Security Policy is built from the active apps' `csp`, so the browser refuses any host an app didn't list.

## Read more

- [Data](data.md), for how the content a block shows is stored and saved
- [Blocks](blocks.md), for the kinds of blocks and the components that show their entries
- [Design tokens](../foundations/design-tokens.md), for the names an app's CSS reads
- [CLI](cli.md), for the commands that build the site and run the apps' after-build steps

## What's missing

None.

## Open questions

None.
