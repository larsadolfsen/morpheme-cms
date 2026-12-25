# Apps

An app is a folder of code and data that adds blocks, components, settings, pages and editor parts to a Morpheme site without changing the CMS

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

An installed app has an id, like `a4k9`, that the site's database assigns on its install record when the app is installed or saved. The folder is `src/apps/events/`, and the id isn't written in `app.json`.

- **Where it's used:** the build uses the id for the `data-mo-app` attribute on each of the app's blocks and for the names of its own custom properties, like `--mo-app-a4k9-gap`. You write `--mo-gap`, and the build adds the id
- **Unique:** two apps on a site never share an id, so a block from one app never styles a block from another
- **Stable:** the id never changes when the app is updated, turned off, or removed and installed again from a backup, because it belongs to the install record in the database
- **The store's id:** an app from the Appstore also keeps the store's permanent id, in `identifier` on its install record, so an update finds the right app. A developer's own app for one site has no store id

## Install

- **Where it comes from:** you install an app from the store, or write it in the site's own `src/apps/<id>/` folder
- **The list:** `src/data/apps.json` lists the installed apps by folder and the ones that are turned off, and each has an install record in the database with its id. A new site has the four preinstalled apps, `{ "installed": ["blog", "redirects", "link-checker", "cookie-banner"] }`, and a site that also has Events, turned off, adds `"events"` to `installed` and `"off": ["events"]`
- **Preinstalled:** every new site has the [Blog](../apps/blog.md), [Redirects](../apps/redirects.md), [Link checker](../apps/link-checker.md), and [Cookie banner](../apps/cookie-banner.md) apps. Like every app, each can be replaced or removed. What they build on is [core](#core-and-apps)
- **Any site:** an app works on a new, empty site made from the starter, and never depends on one site's content
- **Saving:** an app saves its content through the gateway's storage contract, like the editor. See [Saving](data.md#saving)
- **Installing:** a person with the `apps` permission installs an app from the Appstore in the editor. An app is code, so installing it adds its folder to the site's code and deploys the site again through the [deploy contract](#the-deploy-contract). Then [setup](data.md#setup) adds the app's settings row and any rows with fixed `@id`s that the app needs
- **Removing:** archives the app. Its code is left out of the next build and the site deploys again, and its settings, content, and install record stay as archived. Its blocks on pages, copies of its templates, and layouts with items are marked archived and skipped, so no page breaks. Installing the app again, or **Restore**, removes the marks and everything returns in place. After 30 days the archive deletes it for good, as [Archive and delete](data-model.md#archive-and-delete) says
- **Links first:** links to the app's pages must be handled before it's archived. The archive dialog lists every link and every use, and each is a link into the editor on that page with that item selected. The app's page in the editor lists the same, and so does the MCP server
- **Needed by another app:** an app that another installed app lists in `requires` can't be archived until that app is archived or removed. This is Morpheme's choice, because the other app can't work without it

## Content types from apps

Pages are built in. Every other content type comes from an app, like posts from the [Blog](../apps/blog.md) app, or recipes, events, or products: all the items of one schema.org type, each with the same fields. The CMS has no products of its own.

- **Items:** each item is a row of its own, with `Draft`, `Published`, and `Archived`, scheduling, tags, and search, as for a post
- **Pages:** optional. A content type with a `path`, like `/recipes/`, gives each item a page at its own address, and a changed address keeps the old one in `previousUrls`, which redirects. Team members can be a content type with no pages
- **Showing it:** any entries block [reads its entries](blocks.md#make-a-block-dynamic) from the content type, or from one of its [collections](content-types.md#collections-categories-and-tags), when its Dynamic setting is on, as cards, a list, a carousel, or a table. An entry in any list can also [refer to](data-model.md#references) one item by `@id`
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
- **Removing:** a content type stays while an installed app or the Content types app still names it. Then it's archived with its items, which are marked and skipped, so installing it again brings them back, and the archive deletes them after 30 days

An app adds what's special to a content type, like an ingredients block or a checkout, and never a version of the type of its own.

## Small apps

Each app does one job, like a sitemap, redirects, a cart, or a checkout. A small app is easy to keep up to date, to check, and to replace.

- **Through content types, not each other:** apps work together through the content types they share. A cart and a checkout both read the products, so neither needs the other's code
- **Needs:** an app that can't work without another names it in `requires`, like a checkout that needs a payment app, and the Appstore installs both
- **Bundles:** the Appstore offers a bundle, like a shop, that installs a set of apps in one step. Each app in it is installed on its own, so you can turn one off or replace it, and the rest keep working
- **Jobs:** an app names its job in `job`, like `checkout`. Morpheme's list of jobs says how many apps may do each one at a time:

| Job | Active apps | Example |
| :--- | :--- | :--- |
| One app | One | A checkout, redirects, a sitemap, a [storage provider](#a-storage-provider) for content, a media provider for files, an [email sender](#an-email-sender) |
| Several apps | Any number | Payment methods, like a card and a bank transfer, and [backup destinations](#a-backup-destination), like Dropbox |

- **Replacing:** when a job takes one app and you activate another, the one before is turned off and keeps its folder, settings, and data
## Core and apps

What other apps build on is Morpheme's core, and everything else is an app:

| Core | Apps build on it, like |
| :--- | :--- |
| Files and media records | A stock photo library, a form upload, a digital asset manager |
| Forms and messages | Email for new messages, a form upload |
| Content types, layouts, collections, tags, and filtering by tag and category | Blog, a recipe app, a shop |
| Cookies: the list of each app's `cookies`, the cookies you or a scanner add to it, and the visitor's consent | A cookie banner, a cookie scanner that finds cookies no app listed |
| Search | Every content type, whose items it finds |
| The sitemap | Every content type with pages, whose pages it lists |
| Redirects from `previousUrls` | A redirects app that shows and edits them |

- **Core can't be removed,** because apps depend on it. Where it stores, sends, or calls something outside, it does so through the [gateway](gateway.md), whatever service sits behind it
- **Every app can be removed,** the preinstalled ones too

## The gateway

A site has one [gateway](gateway.md), the one place where its CMS and its apps reach anything outside themselves. It's one API with a namespace for each contract: `gateway.storage.*`, `gateway.media.*`, `gateway.auth.*`, `gateway.backup.*`, `gateway.deploy.*`, `gateway.email.*`, and `gateway.api.*`. For [timed tasks](gateway.md#tasks) and [block and limit rules](gateway.md#block-and-limit-rules), it also has `gateway.tasks.*` and `gateway.rules.*`.

- **Where it runs:** in each site's own CMS, on any host. Nothing runs on Morpheme's servers. Morpheme runs only the Appstore
- **No direct calls:** an app never calls an outside service itself. Its server code calls `gateway.api.fetch`, or the contract that fits, and the gateway enforces permissions, secrets, logging, and rate limits for every call
- **The contracts:** [storage](data.md#storage-contract), [media](data.md#media-providers), [email](#an-email-sender), [deploy](#the-deploy-contract), [auth](#the-auth-contract), [backup](backups.md#the-backup-contract), and [API](gateway.md#the-api-contract). Each has fixed operations and a fixed shape for what they return
- **Providers are apps:** an app fills in a contract to add a provider. Adding one never changes the rest of the CMS, and Morpheme keeps no code for any provider except the gateway's own database and GitHub storage providers. See [Write a provider](providers.md)
- **Permissions:** an app shows the permissions it needs when a person installs it, and the gateway refuses everything else

## The deploy contract

What visitors get changes only through the deploy contract: new code, like an app or a theme, and new content. Morpheme defines its operations, and an app for each host fills them in:

| Operation | Does |
| :--- | :--- |
| `preview` | Deploys the site's code with a change, like a new app or theme, to a preview, and returns the preview's address |
| `publish` | Makes a preview the live site |
| `discard` | Removes a preview that wasn't published |
| `update` | Takes the `@id` of every document whose live version changed, makes the change show, and returns `live` or `building` |

- **Only for code:** `preview`, `publish`, and `discard` are for a change to the site's code. Content, settings, colors, and token values are saved through the gateway's storage contract and never deployed. A draft of a page is previewed on the site itself, for a signed-in writer
- **Live changes:** when a publish, a scheduled publish, an archive, a restore, a delete, or a restored backup changes what's live, the gateway calls `update` with every `@id` it changed, also of a document that's no longer public. The host's app decides what to build and how, and nothing else in the CMS builds or clears pages
- **Live or building:** `live` means the change shows now. `building` means it shows when the host's build is done, like after a commit by the GitHub provider
- **Who deploys code:** the editor when you install or remove an app, and the MCP server's `save_app` and `save_theme`. None of them knows the host
- **An app's checks:** `preview` checks every installed app against the app contract, on every change to the site's code: a first install, an app's update, a change to the site's own app, and an update of Morpheme itself. The same checks run in `npm run check` and in the Appstore when an author publishes a version
- **A failed deploy:** when the code doesn't build or the host refuses it, `preview` says why, and the live site stays as it was
- **Who sees a failure:** whoever made the change. An Admin sees the reason in the editor, an assistant gets it in `save_app`'s result, a developer sees it in the deploy's output, and the Appstore refuses an author's version with the reason. When a Morpheme update no longer fits an installed app, the site keeps running the old version
- **Who may publish:** a person with the `apps` permission. A preview never changes the live site
- **Hosts:** a host app fills in the deploy contract. Running Morpheme on another host means installing the apps that fill in the storage and deploy contracts for it, and nothing else
- **Choosing the host:** the site's `src/site/config.ts` names it and its settings, like `deploy: { provider: 'cloudflare', pages: 'cached' }`, next to its storage services. The CMS's own server side calls the gateway, and only the host's app knows how that host builds and publishes

### Cached or HTML

The Cloudflare host app has one setting, `pages`, for how a page reaches a visitor:

| `pages` | A page | A change to one page | A change to a global, like the header or the colors |
| :--- | :--- | :--- | :--- |
| `'cached'`, the default | Drawn on its first visit, then kept at the edge | Clears the kept copies of the pages that show it | Clears every kept copy |
| `'html'` | Built as HTML before anyone visits | Builds that page and the pages that show it | Builds every page, and `update` returns `building` |

- **Waiting:** with `'cached'`, a visitor who finds no kept copy waits while the page is drawn
- **GitHub provider:** a save is a commit that the host builds, so a page is built whatever the setting

### Rendering pages on a host

With `pages: 'cached'`, a page is drawn when it's first asked for, so the host app also brings what renders it. On Cloudflare, the Cloudflare host app brings Astro's Cloudflare adapter, and the site's own configuration never names an adapter. Another host app brings that host's adapter the same way.

- **The Worker answers first:** the CMS's Worker is the site's entry. Its permissions, secrets, logging, and rate limits apply to every request before Astro sees it. A request for a file in the build is served from the build, and any other address goes to Astro's handler, which renders the page from the database
- **Files stay files:** the build writes the site's static files to `dist/`, and the server code beside it to `dist-server/`, which holds the Worker's generated configuration. Anything that reads `dist/` today reads the same files
- **Deploying:** the site's `wrangler.jsonc` names the Worker in `src/worker.js`. The build writes a redirect to the generated configuration in `dist-server/wrangler.json`, so `wrangler deploy` and the host's build deploy it with no flag. The preview and publish operations of the deploy contract do the same for the host
- **Building:** the host's build setting runs `npx morpheme ci-build`, because the Worker's configuration is generated and its `build` line is not read. On Cloudflare, you set the Build command once in the site's build settings, and leave the Deploy command as `npx wrangler deploy`. The site's `predeploy` script runs the same build for a deploy by hand
- **Pages from the database:** on a site with a database, the front page, the blog and its tag pages, every page and post, the 404 page, the RSS feed, the search index, and the content sitemap are drawn when they're asked for. Each reads the published rows, and a content file fills any address that no page or post row holds. A row that isn't published shows nothing at its address, but the front page, the blog page, and the 404 page keep their file. A draft, an unpublished edit, and a private document never show. An address with no page answers 404, or redirects when a page has moved from it. A page's `text` is drawn as sanitised Markdown with its blocks. A `WebPage` row drawn at its own address takes the site's name for its title and `inLanguage` for its `lang` from the `site` row, read through its own live collection
- **Cache:** a page from the database is kept in the host's cache for an hour (`PAGE_MAX_AGE`) and tagged with the rows it reads, the addresses it looks up, its own address, and one tag for all pages. A page that lists or queries pages or posts also carries a tag that every publish, archive and restore clears. `update` clears the tags of the `@id`s it gets and of the current, published, and previous addresses of the pages and posts among them, and a global with a fixed `@id` (the site, the business, the footer) clears every page. A page that reads more than 900 rows and addresses is cleared by every change. Only a found, published page carries cache headers; every other response is `no-store`. When clearing fails, the publish still stands and the answer carries a warning, so a page can be out of date for at most the hour
- **No bindings of its own:** the adapter adds no storage, session, or image binding, because every binding belongs to a contract. Sessions and the adapter's image transforms are off
- **Secrets:** `compatibility_flags` in the site's `wrangler.jsonc` holds `nodejs_compat_do_not_populate_process_env`, so no code reads a secret from `process.env`, and `disallow_eval_during_startup`, so no code is built from text when the Worker starts. The starter has both, and the check fails on a site whose apps have server code without them
- **The database binding:** the site's database is a D1 binding the storage provider names, which the Worker and the live loader share
- **Pinned version:** the host app pins the adapter's version, because a new major version of the adapter can change how the site is configured and deployed

Two rules for a site's own live collections:

- **Read the binding inside the loader:** `src/live.config.ts` runs in Node while Astro builds and generates types, and in the Worker when a page renders. Read the database binding when the loader is called, never at the top of the file, where it doesn't exist yet
- **Name it differently:** a live collection can't share a name with a content collection. Use a name like `webpages`, not `pages`

## The auth contract

People sign in to the editor and the MCP server only through the auth contract. A proven provider checks who they are, and Morpheme never keeps passwords. Morpheme defines the operations, and a sign-in app fills them in for each provider:

| Operation | Does |
| :--- | :--- |
| `start` | Sends the person to the provider to sign in |
| `finish` | Takes the provider's answer, and returns the provider's user ID and the person's email |
| `signOut` | Ends the session |

- **Morpheme keeps the rest:** it finds the `Person` whose `identifier` is the provider's user ID, and that person's `role` decides what they may do. See [Roles](content-types.md#roles)
- **Session:** a cookie that only the CMS's server side can read, so the browser never holds the provider's token
- **Providers:** a developer adds a sign-in option, like GitHub, Google, or passkeys, by writing an app that fills in this contract, and nothing else in the CMS changes
- **Passkeys:** a provider can check a passkey instead of sending the person elsewhere. Its `start` asks the browser for the passkey, and its `finish` returns the passkey's user ID and the person's email, so roles work the same
- **Not for automations:** a script or a scheduled job uses an access token and never signs in. See [Automations](content-types.md#automations)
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
| `settings` | no | The settings form: its fields and their values. A field with `secret: true` holds a credential, stored encrypted in the database and never in the repository. See [Secrets](gateway.md#what-the-gateway-enforces) |
| `backupDestination` | no | Where backups go, for an app with the job `backup-destination`: its protocol, hosts, authentication, and requests. It needs no code. See [A backup destination](#a-backup-destination) |
| `storageProvider` | no | The database it connects, for an app with the job `storage-provider`: its dialect, hosts, authentication, and requests. It needs no code. See [A storage provider](#a-storage-provider) |
| `emailSender` | no | How the site sends email, for an app with the job `email-sender`: its hosts, authentication, and one request. It needs no code. See [An email sender](#an-email-sender) |
| `mediaProvider` | no | Where the site's files live, for an app with the job `media-provider`: its hosts, authentication, and requests. It needs no code. See [Media providers](data.md#media-providers) |
| `cookies` | no | The cookies it sets, with the setting that turns each on |
| `hosts` | no | Every host its server code may call through [`gateway.api.fetch`](gateway.md#the-api-contract). A call to any other host returns `denied`. Connectors only |
| `csp` | no | The hosts a visitor's browser needs, per Content Security Policy directive. Connectors only |
| `permissions` | no | What of the site it may use: documents, files, email, events, form message checks, and rules. See [Permissions](#permissions) |
| `receives` | no | The calls it takes from outside, and how each sender proves who it is. Connectors only. See [Calls in](gateway.md#calls-in) |
| `tasks` | no | What it runs on a schedule, like `[{ "name": "sync", "repeatFrequency": "PT1H" }]`. See [Tasks](gateway.md#tasks) |
| `job` | no | The one job the app does, from Morpheme's list of jobs, like `checkout` or `payment-method`. The list says whether one app or several may do it at a time. See [Small apps](#small-apps) |
| `requires` | no | The ids of the apps it can't work without, like `["payment"]`. See [Small apps](#small-apps) |
| `contentTypes` | no | The content types it needs, each a type from the catalog and, for pages, their address, like `[{ "type": "Event", "path": "/events/" }]`. See [Content types from apps](#content-types-from-apps) |
| `private` | no | The private types and fields the app adds, like `{ "types": ["Reservation"], "fields": { "Person": ["telephone"] } }`. The gateway's storage contract keeps them from readers who may not see them. See [Public and private](data-model.md#public-and-private) |

An unknown field fails the check. The app's texts are in English, in its own language file.

## What an app adds

| Folder or file | Adds |
| :--- | :--- |
| `components/<name>/` | A [component](#components-from-an-app) the app's blocks are built from, with its look and how it acts |
| `blocks/<type>/` | A block, built from components, with its editor form and the layouts it may go on or is required on. See [Where a block may go](blocks.md#where-a-block-may-go). Its data follows the [kinds of blocks](blocks.md#kinds-of-blocks): a list of entries is an `ItemList` of `ListItem`s, like every list |
| `pages/` | The [layouts](content-types.md#layouts) it adds: an item layout and a collection page for each content type with a `path`, like `/events/`, and pages it needs once, like a checkout. Installing the app adds them as pages you edit in the editor |
| `templates/<name>.json` | A [template](templates.md): blocks saved to reuse, like opening hours or a call to action. See [Templates from an app](#templates-from-an-app) |
| `hooks/<name>.ts` | Code the build runs in the sandbox, such as `page-colors` |
| `after-build.ts` | Code the build runs once in the sandbox, which writes JSON files for the Worker |
| `worker.js` | Routes under `/api/<id>/` on the site's Worker, and the functions the [gateway calls](gateway.md#what-comes-to-an-app): `fetch`, `receive`, `event`, `task`, and `check`. It gets [four helpers](gateway.md#what-the-code-gets), never the site's keys |
| `editor.ts` | The app's page in the editor, its widgets on the start screen and its slots |
| `check-page.md` | A test page with each of the app's blocks, which the checks draw |

An app's blocks are built from components: Morpheme's, like the [card](../components/card/overview.md), and the app's own. See [Build from components](blocks.md#build-from-components). An app reads only the [design tokens](../foundations/design-tokens.md), like `--mo-sys-color-primary`. It uses no utility classes, and its CSS is scoped to its own blocks and components.

Blocks that aren't Material 3 components and that most sites don't need are apps, not part of the CMS. The Products app, which manages products and services for any block to show, and testimonials are two of them.

### Components from an app

A [component](layers.md#block-component-and-app) is a part that blocks are built from. Add one to your app when no Morpheme component does the job, like a color swatch or a quantity stepper. It lives in `src/apps/<app>/components/<name>/`, and its name starts with the app's, like `shop/swatches`.

- **Never replaces:** it takes the place of no component of Morpheme's or of another app
- **Morpheme's controls:** it never makes its own button or field. It uses Morpheme's
- **All design from the theme:** it reads `--mo-` tokens, so every theme styles it
- **Behaviors:** it attaches Morpheme's [behaviors](layers.md#behaviors), like selecting or dragging, instead of writing its own
- **Data:** it knows no block, and gets data only from the block that uses it and from its own app
- **Script:** it may run code in the browser, only on a page that shows a block that uses it
- **One app:** only its own app's blocks use it. Apps share data, never code. When two apps need the same part, like rating stars, it becomes a Morpheme component

### Templates from an app

An app adds a [template](templates.md) with a file in `templates/`: the template's `name` and `text`, and the blocks its `::block` lines place, each with a local `@id`:

```json
{
  "name": "Opening hours",
  "text": "## Opening hours\n\n::block{#hours}",
  "blocks": [
    {
      "@type": "ItemList",
      "@id": "hours",
      "componentType": "StandardList",
      "itemListElement": [
        { "@type": "ListItem", "@id": "mon", "item": { "@type": "Thing", "name": "Monday", "description": "9 to 17" } }
      ]
    }
  ]
}
```

- **On install:** the site makes the template and its blocks as rows, with `@id`s its database assigns, and rewrites the `::block` lines to match. The install shows what the app adds, like its blocks and layouts
- **Then the site's own:** an installed template is an ordinary template. A person places it, and changes it only here or everywhere, and an update of the app never overwrites it. A new version's new template is added. Archiving the app marks the copies of its templates and the app's blocks inside any template, so they show nothing until it's restored. A template of the app with no copies is archived with the app, like the rest of its content
- **Its blocks:** a template's blocks may be the app's own blocks or any other block. The app names the blocks it needs in `requires` when they come from another app
- **Same for every app:** Morpheme's own apps use `templates/` like any other, with no extra permission and no other path
- **Themes too:** a theme can ship templates the same way. See [Themes](themes.md#templates-from-a-theme)

### Override a token for a block

A block changes a theme's token for its own elements by setting it on the class of its outer element. The build scopes the rule to the app's blocks, so no other block changes.

- **Where:** on the block's own class, never on `:root`, `html`, or `body`, which the check refuses
- **Values:** point at other `--mo-` tokens, like `var(--mo-sys-color-tertiary-container)`, so themes, dark mode, and the site's own token values still flow through. The build refuses hard-coded colors, type, spacing, corner radii, elevations, durations, and easing in the app's CSS, with the file and line
- **Structural values:** `0`, `auto`, `100%`, `1fr`, and aspect ratios like `16 / 9` aren't design choices and stay as they are. So do widths, heights, positions, and border widths, also in a token that sets one, like `--mo-comp-grid-columns`
- **A missing token:** define your own custom property in the block's CSS with a short name, like `--mo-gap`, and point it at a system or reference token. The build names it `--mo-app-<id>-gap`, so another app's `--mo-gap` never clashes with it
- **Nested blocks:** a token on the block's outer element is inherited by everything inside it, including another app's block nested in yours. To change only the components your block draws itself, set the token on the component's class, like `.mo-card--filled`. The build stops that rule at the boundary of another app's block
- **Names:** only Material 3 token names with the `--mo-` prefix. See [Design tokens](../foundations/design-tokens.md)

```css
.event-list {
  --mo-comp-filled-card-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

The [card](../components/card/code.md#override-a-token-for-your-block) has the steps.

### A side sheet from an app

An app can open its own [modal side sheet](../components/side-sheet/modal.md), such as a shop's cart that opens from the right. The app's `editor.ts` registers the sheet with a name and the app's block that fills it. The app also adds a Button block that a writer places in the right area of an app bar, and the button opens the sheet. The sheet is the theme's side sheet, so the app adds no component. On a compact window only one modal is open at a time: opening the cart closes the menu, and the other way round. The menu stays the navigation rail, which opens from the side its block's `side` names.

### A widget from an app

An app can add widgets to the editor's start screen. Its `editor.ts` lists each one under `widgets`:

| Field | Holds |
| :--- | :--- |
| `label`, `hint`, `icon` | What the person sees when they add the widget |
| `size` | `small` for one cell of the grid, square on a phone and twice as wide from a medium window, or `full` (default) for the whole width |
| `settings` | The fields a person sets when they add the widget, like an app's settings |
| `component` | Draws the widget's content |

The editor draws the widget's [outlined card](../components/card/outlined.md), so every widget has the same corners, spacing and colors. The component draws only the content: a title, one fact in a large type size, and the one action that comes next as a [button](../components/button/overview.md), not a text link. A widget shows the site's own data. It never shows advertising: no ads, no sponsored content, and no promotion of the app, its publisher, or anyone else. Each person decides which widgets their start screen has, and in which order.

### A backup destination

An app with the job `backup-destination` says where the site's [encrypted exports](backups.md#encrypted-exports) go, like Dropbox, S3, or a WebDAV server. It runs no code on the site's server. It only declares a destination in `app.json`, and Morpheme's backup contract does the work: it pushes each encrypted archive to the destination, and lists, gets, and deletes archives through the protocol the app declares.

The `backupDestination` field has four parts:

| Part | Holds |
| :--- | :--- |
| `protocol` | How Morpheme talks to the service: `s3` for an S3-compatible API, `webdav`, or `http` for a service's own API, described by the app |
| `hosts` | Every host the gateway may call for this app. A call to any other host returns `denied` |
| `auth` | How the admin connects the service: `oauth2`, with its URLs and `scopes`, or `credentials`, with the setting fields it needs |
| `requests` | With `protocol: "http"` only: a request template for each of `put`, `list`, `get`, and `delete` |

With `s3` and `webdav` the app needs no `requests`: Morpheme already speaks the protocol, and the app declares the service's address and the settings the admin fills in. With `http`, a request template has a `method`, a `url`, `headers`, and an optional `body`, and may use only `{name}`, the archive's name, and `{token}`, the access token. A `list` request template also says where the names, sizes, and times are in the answer. A request template is data, never code, so it can't do anything but one declared request.

A Dropbox app's `app.json`, in `src/apps/dropbox-backup/`:

```json
{
  "name": "Dropbox backup",
  "publisher": "Example Publisher",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "cloud_upload",
  "description": "Saves the site's encrypted backups to Dropbox.",
  "role": "connector",
  "job": "backup-destination",
  "backupDestination": {
    "protocol": "http",
    "hosts": ["api.dropboxapi.com", "content.dropboxapi.com", "www.dropbox.com"],
    "auth": {
      "type": "oauth2",
      "authorizationUrl": "https://www.dropbox.com/oauth2/authorize",
      "tokenUrl": "https://api.dropboxapi.com/oauth2/token",
      "scopes": ["files.content.write", "files.content.read", "files.metadata.read"]
    },
    "requests": {
      "put": {
        "method": "POST",
        "url": "https://content.dropboxapi.com/2/files/upload",
        "headers": {
          "Authorization": "Bearer {token}",
          "Dropbox-API-Arg": "{\"path\":\"/{name}\",\"mode\":\"add\"}",
          "Content-Type": "application/octet-stream"
        }
      },
      "list": {
        "method": "POST",
        "url": "https://api.dropboxapi.com/2/files/list_folder",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
        "body": "{\"path\":\"\"}",
        "entries": "entries",
        "name": "name",
        "size": "size",
        "dateCreated": "server_modified"
      },
      "get": {
        "method": "POST",
        "url": "https://content.dropboxapi.com/2/files/download",
        "headers": { "Authorization": "Bearer {token}", "Dropbox-API-Arg": "{\"path\":\"/{name}\"}" }
      },
      "delete": {
        "method": "POST",
        "url": "https://api.dropboxapi.com/2/files/delete_v2",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
        "body": "{\"path\":\"/{name}\"}"
      }
    }
  }
}
```

- **No server code:** the app has no `worker.js`, so nothing of it runs on the site. Morpheme's own code makes the request the request template describes, and the app is data a person can read in a minute
- **Only encrypted archives:** the CMS encrypts the export before it calls `put`, so the service never sees a document, a file, or the key. A destination can lose or refuse an archive, but never read one
- **Third parties allowed:** because the app runs no code and sees only encrypted data, any publisher may make one. The store's rule that full code comes only from first-party publishers doesn't apply to it
- **The admin sees what it does:** before it's installed, the editor lists the app's hosts and scopes, like "Sends encrypted backups to api.dropboxapi.com and content.dropboxapi.com, and can read and write files in your Dropbox"
- **Private credentials:** a token or key is a settings field with `secret: true`. It's [stored encrypted](gateway.md#what-the-gateway-enforces) in the installation's database, shows in the editor only as set, is never sent back to a browser, and no [permission](#permissions) returns it. Only the backup contract reads it
- **Least privilege:** an app declares the narrowest `scopes` that work, and the admin sees them. For Dropbox that's an app folder, `Apps/<app name>/`, never the whole account. Where a service can make a credential that only adds files, like an S3 token that can write and can't read or delete, the app asks for it and the bucket's lock keeps what's written. Where it can't, as with Dropbox, the encryption keeps the archives private, and the service's own file history is the protection against deletion
- **Several at once:** a site can run any number of destinations, like Dropbox and a bucket of its own, so losing one account never loses every copy
- **Failing:** a destination that fails never fails an export to the others. **Settings › Backups** shows which one failed and when it last worked. See [Checks](backups.md#checks)

### A storage provider

An app with the job `storage-provider` connects the site's [storage contract](data.md#storage-providers) to a database, like a hosted SQLite service. It runs no code on the site. It declares a connection, and Morpheme's storage code runs every operation through it.

The `storageProvider` field has five parts:

| Part | Holds |
| :--- | :--- |
| `dialect` | The SQL the database speaks, like `sqlite` |
| `hosts` | Every host the storage code may call for this app. A call to any other host is refused |
| `auth` | How the admin connects: `oauth2` or `credentials`, as for a [backup destination](#a-backup-destination) |
| `requests` | A request template for `run`, one statement with its arguments, and for `batch`, several statements that succeed or fail together. It may use only `{statements}` and `{token}` |
| `limit` | The database's size limit in bytes, which `usage` reports and the editor's space warning counts against. Morpheme's choice: a database that sets none has no limit, and no warning |

```json
{
  "name": "Example database",
  "publisher": "Example Publisher",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "database",
  "description": "Stores the site's content in Example database.",
  "role": "connector",
  "job": "storage-provider",
  "settings": [{ "name": "token", "label": "API token", "secret": true }],
  "storageProvider": {
    "dialect": "sqlite",
    "hosts": ["db.example.com"],
    "auth": { "type": "credentials", "fields": ["token"] },
    "requests": {
      "run": {
        "method": "POST",
        "url": "https://db.example.com/v1/query",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
        "body": "{statements}"
      },
      "batch": {
        "method": "POST",
        "url": "https://db.example.com/v1/batch",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
        "body": "{statements}"
      }
    }
  }
}
```

- **Atomic `batch`:** the database must run a batch as one transaction. An app that declares a `batch` the database can't run atomically fails Morpheme's check, and can't be installed
- **No server code:** nothing of the app runs on the site. A provider that needs code of its own is a full-code app, and the store accepts that only from first-party publishers
- **Permissions at install:** the editor lists the app's hosts and says it reads and writes all of the site's content, because the storage code sends every document, public and private, as it's stored. Morpheme shows the permissions and takes no responsibility for the platform
- **Credentials:** no [permission](#permissions) returns a `secret` setting. Only the storage code reads it
- **One at a time:** a site has one content provider. Activating another doesn't move the content. See [Moving](data.md#storage-providers)

### An email sender

An app with the job `email-sender` lets the core send email through a service, like a transactional email API. It runs no code on the site: the email contract sends each email for it. The core sends one kind of email: a note for each new form message, to the addresses the admin sets in the app's settings. An app with the [`email` permission](#permissions) sends its own, like a booking's confirmation, with `gateway.email.send`, which takes `to`, `subject`, `text`, and optional `html` and `replyTo`. Bulk mail, like a newsletter, is an app's own job, through its own connector.

The `emailSender` field has three parts:

| Part | Holds |
| :--- | :--- |
| `hosts` | Every host the core may call for this app |
| `auth` | How the admin connects: `oauth2` or `credentials`, as for a [backup destination](#a-backup-destination) |
| `send` | One request template. It may use only `{from}`, `{to}`, which is the app's `notify` setting for the core's note and the `to` of an app's email, `{replyTo}`, `{subject}`, `{text}`, `{html}`, and `{token}` |

```json
{
  "name": "Example mail",
  "publisher": "Example Publisher",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "mail",
  "description": "Sends the site's email through Example mail.",
  "role": "connector",
  "job": "email-sender",
  "settings": [
    { "name": "token", "label": "API token", "secret": true },
    { "name": "notify", "label": "Send new messages to" }
  ],
  "emailSender": {
    "hosts": ["api.mail.example.com"],
    "auth": { "type": "credentials", "fields": ["token"] },
    "send": {
      "method": "POST",
      "url": "https://api.mail.example.com/v1/send",
      "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
      "body": "{\"from\":\"{from}\",\"to\":\"{to}\",\"reply_to\":\"{replyTo}\",\"subject\":\"{subject}\",\"text\":\"{text}\"}"
    }
  }
}
```

- **One at a time:** a site has one email sender. Without one, the site sends no email, and new messages are only kept as private messages, which people with the `messages` permission read in the editor
- **Values are escaped:** Morpheme puts each value into the request template as data, so a visitor's message can't change the request
- **No visitor address as sender:** `{from}` is always the site's own address and `{replyTo}` the visitor's, so a form can't send mail as someone else
- **Permissions at install:** the editor lists the app's hosts and says it sends the text of every form message and every app's email to them. Morpheme shows the permissions and takes no responsibility for the platform
- **Failing:** a failed send is tried again, and the message is kept as a private message whether the email was sent or not

## Places and access

Each kind of code runs in one place, with one access level:

- **Sandboxed:** hooks and `after-build.ts` run in a sandbox with time, memory and output limits. They import only from their own folder and the CMS's public modules
- **Full:** blocks, components, pages, `editor.ts` and `worker.js` run without a sandbox. The store accepts full code only from first-party publishers

A failing app never fails the build. Its result is dropped, and the app's page in the editor shows the problem. [Server code that reaches too far](gateway.md#what-server-code-may-use) is left out the same way, and `npm run check` fails on it.

## Permissions

An app uses only what its `permissions` list, and the gateway refuses the rest. Without `permissions`, an app saves nothing, hears of nothing, and reads no more than a visitor:

```json
"permissions": [
  { "contract": "storage", "type": "Event", "operations": ["get", "list", "save", "publish"], "events": ["publish"] },
  { "contract": "media", "operations": ["upload"] },
  { "contract": "email", "operations": ["send"] }
]
```

| Field | On | Value |
| :--- | :--- | :--- |
| `contract` | Every entry | What's used, by its name in the gateway: `storage`, `media`, `email`, or `rules` |
| `type` | `storage` | The documents' `@type`. One type for each entry |
| `operations` | `storage`, `media`, and `email` | The operations the app may call: the [storage contract's](data.md#storage-contract) `get`, `list`, `save`, `publish`, `archive`, `restore`, and `history`, the media contract's `upload`, or the email contract's `send`. `check` on `Message` lets it [check form messages](gateway.md#check-before) |
| `events` | `storage` | The changes it [hears of](gateway.md#events). It needs `get` in `operations` |

A `rules` entry is `{ "contract": "rules" }`, for [block and limit rules](gateway.md#block-and-limit-rules).

- **Shown at install:** the editor lists each entry in plain words, like "Reads and publishes events", "Reads form messages", or "Sends email as the site". An update that asks for more shows what's new, and waits for your yes
- **Reading:** `get` and `list` also return drafts and private documents of the type, so a mailing-list app that reads `Message` reads what visitors sent. Of every other type, they return what a visitor sees. See [Reading from an app](data.md#reading-from-an-app)
- **Saving:** `save` writes drafts of the listed types, with the blocks they place, and never publishes. See [Saving from an app](data.md#saving-from-an-app)
- **Blocks:** an entry covers the blocks its documents place, blocks inside blocks included. The app gets each one with `get` and its `@id`. A page, a post, a person, or a private document is never covered this way, and a private document, like a visitor's `Message`, places no blocks
- **Only server code:** a block's own code gets nothing from `gateway.storage`
- **Its own content types:** an app lists them in `permissions` too, so the install shows everything it may do
- **Never deletes:** no app can `delete`. It can `archive`, and [only a person deletes by hand](data-model.md#archive-and-delete)
- **Never changes:** no app can save, publish, archive, or restore a `SoftwareApplication`, the install records, settings, and automations, a `Person`, a `Role`, the `WebSite`, or an `AgreeAction`, a visitor's consent, which the core saves. So no app can give itself more rights
- **Never reads:** no app reads a `Person`'s private fields, an automation's `role`, `expires`, or `tokenHash`, or a `secret` setting. A filter, a sort, or a search can't match them either
- **Sandboxed code:** hooks and `after-build.ts` run while the site builds, and get only the published documents `permissions` list
- **History:** a revision an app saved names the app in `saved_by`, as `app:` and the app's id
- **Same for every app:** Morpheme's own apps list their permissions like any other, and none has another way in

## Roles

- **Plugin:** has no outside access. It lists no host in `hosts` or `csp`, has no `receives`, and its code may not call the gateway's `api` contract
- **Connector:** sends data to, or loads code from, an outside service. It lists every host its server code calls in `hosts`, every host the browser needs in `csp`, and every call it takes from outside in `receives`, and may call an MCP server and add an image source to the editor's image picker

The gateway refuses any host an app didn't list in `hosts`, and the site's Content Security Policy is built from the active apps' `csp`, so the browser refuses any host an app didn't list there.

## Read more

- [Data](data.md), for how the content a block shows is stored and saved
- [Blocks](blocks.md), for the kinds of blocks and how to make one
- [Layers](layers.md), for how blocks, components, and apps fit together
- [Design tokens](../foundations/design-tokens.md), for the names an app's CSS reads
- [CLI](cli.md), for the commands that build the site and run the apps' after-build steps

## What's missing

- Which files a component's folder holds, and how a block imports it.
- SQL dialects other than `sqlite` for storage providers.
- How an app moves to another site with its id, when the id is the site's own.
- Whether a media provider needs a request template to read a file back, for backups of files.
- How the Cloudflare host app moves to an adapter that replaces `wrangler.jsonc` with its own configuration file, and what that means for sites already deployed.

## Open questions

None.
