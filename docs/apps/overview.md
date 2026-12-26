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

## The app's id

Every installed app has an id, like `a4k9`. You don't write it in `app.json`: the site's database makes it when the app is installed or saved, and keeps it on the app's install record, its row in the database.

- **Where it's used:** the build puts the id in the `data-mo-app` attribute on each of the app's blocks, and in the names of the app's own custom properties, like `--mo-app-a4k9-gap`. You write `--mo-gap`, and the build adds the id
- **Unique:** two apps on a site never have the same id, so a block from one app never styles a block from another
- **Stable:** the id stays the same when you update the app, turn it off, or remove it and install it again from a backup, because it belongs to the install record
- **The store's id:** an app from the Appstore also has a permanent id from the store, in `identifier` on its install record. An update uses it to find the right app. An app you write for one site has no store id

## Small apps

Each app does one job, like a sitemap, redirects, a cart, or a checkout. A small app is easy to keep up to date, to check, and to replace.

- **Share content, not code:** apps work together through the content types they share. A cart and a checkout both read the products, so neither needs the other's code
- **Needs:** an app that can't work without another app names it in `requires`, like a checkout that needs a payment app. The Appstore then installs both
- **Bundles:** the Appstore offers bundles, like a shop. A bundle installs a set of apps in one step, but each app is installed on its own. You can turn one off or replace it, and the rest keep working
- **Jobs:** an app names its job in `job`, like `checkout`. Morpheme has a list of jobs, which says how many apps may do each job at the same time:

| Job | Active apps | Example |
| :--- | :--- | :--- |
| One app | One | A checkout, redirects, a sitemap, a [storage provider](../gateway/storage-providers.md#a-storage-provider) for content, a media provider for files, an [email sender](../gateway/email.md#an-email-sender) |
| Several apps | Any number | Payment methods, like a card and a bank transfer, and [backup destinations](../gateway/backup.md#a-backup-destination), like Dropbox |

- **Replacing:** when a job takes one app and you activate another, the first one is turned off. It keeps its folder, settings, and data

## Core and apps

The core is the part of Morpheme that other apps build on. Everything else is an app.

| Core | Apps build on it, like |
| :--- | :--- |
| Files and media records | A stock photo library, a form upload, a digital asset manager |
| Forms and messages | Email for new messages, a form upload |
| Content types, layouts, collections, tags, and filtering by tag and category | Blog, a recipe app, a shop |
| Cookies: the list of each app's `cookies`, the cookies you or a scanner add to it, and the visitor's consent | A cookie banner, a cookie scanner that finds cookies no app listed |
| Search | Every content type, whose items it finds |
| The sitemap | Every content type with pages, whose pages it lists |
| Redirects from `previousUrls` | A redirects app that shows and edits them |

- **Core can't be removed,** because apps depend on it. When it stores, sends, or calls something outside, it uses the [gateway](../gateway/overview.md), whatever service is behind it
- **Every app can be removed,** the preinstalled ones too

## The gateway

The [gateway](../gateway/overview.md) is the one place where a site's CMS and its apps reach anything outside themselves. Each site has one.

It's one API with a namespace for each contract. A contract is a fixed set of operations for one job, like storing content. What each operation returns has a fixed shape:

- **Contracts:** `gateway.storage.*`, `gateway.media.*`, `gateway.auth.*`, `gateway.backup.*`, `gateway.deploy.*`, `gateway.email.*`, and `gateway.api.*`
- **Tasks and rules:** `gateway.tasks.*` for [timed tasks](../gateway/incoming.md#tasks), and `gateway.rules.*` for [block and limit rules](../gateway/incoming.md#block-and-limit-rules)

How it works with apps:

- **Where it runs:** in each site's own CMS, on any host. Nothing runs on Morpheme's servers. Morpheme runs only the Appstore
- **No direct calls:** an app never calls an outside service itself. Its server code calls `gateway.api.fetch`, or the contract that fits. For every call, the gateway enforces permissions, secrets, logging, and rate limits
- **The contracts:** [storage](../gateway/storage.md), [media](../gateway/media.md#media-providers), [email](../gateway/email.md#an-email-sender), [deploy](../gateway/deploy.md#the-deploy-contract), [auth](../gateway/auth.md#the-auth-contract), [backup](../gateway/backup.md#the-backup-contract), and [API](../gateway/api.md#the-api-contract)
- **Providers:** a provider connects a contract to a service. An app adds one by filling in the contract. Adding one never changes the rest of the CMS. Morpheme keeps no code for any provider, except the gateway's own database and GitHub storage providers. See [Write a provider](../gateway/providers.md)
- **Permissions:** an app shows the permissions it needs when a person installs it, and the gateway refuses everything else

## What an app adds

| Folder or file | Adds |
| :--- | :--- |
| `components/<name>/` | A [component](components.md#components-from-an-app) the app's blocks are built from, with its look and how it acts |
| `blocks/<type>/` | A block built from components, with its editor form, and the layouts it may go on or is required on. See [Where a block may go](../develop/blocks.md#where-a-block-may-go). Its data follows the [kinds of blocks](../develop/blocks.md#kinds-of-blocks): a list of entries is an `ItemList` of `ListItem`s, like every list |
| `pages/` | The app's [layouts](../data/pages-and-posts.md#layouts): an item layout and a collection page for each content type with a `path`, like `/events/`, and pages it needs once, like a checkout. Installing the app adds them as pages you edit in the editor |
| `templates/<name>.json` | A [template](../develop/templates.md): blocks saved to reuse, like opening hours or a call to action. See [Templates from an app](templates.md) |
| `hooks/<name>.ts` | Code the build runs in the sandbox, such as `page-colors` |
| `after-build.ts` | Code the build runs once in the sandbox. It writes JSON files for the Worker |
| `worker.js` | Routes under `/api/<id>/` on the site's Worker, and the functions the [gateway calls](../gateway/incoming.md#what-comes-to-an-app): `fetch`, `receive`, `event`, `task`, and `check`. It gets [four helpers](../gateway/incoming.md#what-the-code-gets), never the site's keys |
| `editor.ts` | The app's page in the editor, its widgets on the start screen, and its slots |
| `check-page.md` | A test page with each of the app's blocks, which the checks draw |

- **Built from components:** an app's blocks use Morpheme's components, like the [card](../components/card/overview.md), and the app's own. See [Build from components](../develop/blocks.md#build-from-components)
- **Styled by the theme:** an app reads only the [design tokens](../foundations/design-tokens.md), like `--mo-sys-color-primary`. It uses no utility classes, and its CSS changes only its own blocks and components

A block that isn't a Material 3 component, and that most sites don't need, is an app and not part of the CMS. Two examples are testimonials and the Products app, which manages products and services for any block to show.

## Read more

- [Install an app](install.md), for how to install, turn off, and remove an app
- [app.json](app-json.md), for every field of `app.json`
- [Permissions and roles](permissions.md), for what your app may use, and where its code runs
- [Content types from apps](content-types.md), for how your app adds a type of content
- [Components and styles from an app](components.md), for your app's own components, and how its CSS uses tokens
- [Templates from an app](templates.md), for blocks saved to reuse
- [Side sheets from an app](side-sheets.md), for a side sheet of your own
- [Widgets from an app](widgets.md), for what your app shows on the start screen
- [Data](../data/overview.md), for how the content a block shows is stored and saved
- [Blocks](../develop/blocks.md), for the kinds of blocks and how to make one
- [Layers](../develop/layers.md), for how blocks, components, and apps fit together
- [Design tokens](../foundations/design-tokens.md), for the names an app's CSS reads
- [CLI](../develop/cli.md), for the commands that build the site and run the apps' after-build steps

## What's missing

- Which files a component's folder holds, and how a block imports it.
- SQL dialects other than `sqlite` for storage providers.
- How an app moves to another site with its id, when the id is the site's own.
- Whether a media provider needs a request template to read a file back, for backups of files.
- How the Cloudflare host app moves to an adapter that replaces `wrangler.jsonc` with its own configuration file, and what that means for sites already deployed.

## Open questions

None.
