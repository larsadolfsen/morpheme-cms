# Data

The CMS gets and saves all content and media in one place, the gateway's storage and media contracts, whatever system the site runs on

```astro
---
import { getLiveCollection } from 'astro:content';

const { entries } = await getLiveCollection('blog', { keywords: 'recipes', limit: 3 });
---

<ul>
  {entries.map((post) => <li><a href={post.data.url}>{post.data.name}</a></li>)}
</ul>
```

This shows the three newest posts tagged `recipes`. Astro's live content collection reads them through the gateway's storage contract, so your code is the same on every host and never needs to know where the content is stored.

## Where content lives

| What | Where | Example |
| :--- | :--- | :--- |
| Pages, posts, blocks, globals, and media records, with the database provider | One SQLite database per site, one row per document | A post, with its fields as in the [data model](data-model.md) |
| The same documents, with the GitHub provider | Files in the site's repository | `about.md` |
| Images and videos | The host's file storage | `lasagne.jpg` |
| What visitors create, like the cookie banner's consent log | A database | A visitor's consent |

- **SQLite database:** D1 on Cloudflare, a `.sqlite` file on a server or a developer's computer, and Turso on AWS, Azure, and Firebase. Turso is reached with `fetch` alone, so it works from any host, and its databases run in AWS regions
- **Images and videos:** never in the database. Their media record holds the address, size, and alt text
- **Code and content apart:** the site's code, like its apps, theme, and `src/site/config.ts`, lives in the site's git repository, and every change reaches the site through the [deploy contract](apps.md#the-deploy-contract). With the database provider content never goes into git: it holds private data and changes all day. With the GitHub provider the content files are in the repository, because that is where the site chose to save them. See [Storage providers](#storage-providers)
- **Backups:** the site's [backup contract](backups.md) makes and restores restore points, from its service's own backups and from encrypted exports of [`morpheme export`](cli.md), whose files `morpheme import` reads back. Per-document [history](data-model.md#drafts-and-history) is separate

D1's limits, from Cloudflare's [limits](https://developers.cloudflare.com/d1/platform/limits/) and [pricing](https://developers.cloudflare.com/d1/platform/pricing/) pages:

| Limit | Free | Workers Paid |
| :--- | :--- | :--- |
| One database | 500 MB | 10 GB |
| Rows read | 5 million a day | 25 billion a month included |
| Rows written | 100,000 a day | 50 million a month included |
| Queries per request | 50 | 1,000 |
| Restore to an earlier point | 7 days back | 30 days back |


## Rows

Each page, post, block, global, and media record is one row in the database, with the document as JSON in its `data` column. See [Rows](data-model.md#rows) for the columns.

## Storage contract

The [gateway](gateway.md) has one storage contract for content and one media contract for files, and together they handle every read and every save, wherever the site is hosted: on Cloudflare, a server, Firebase, Azure, or AWS. In code they're `gateway.storage.*` and `gateway.media.*`.

- **No direct access:** the site, themes, apps, the editor, and the MCP server never reach a service directly
- **One set of checks:** the gateway's own storage code runs every operation, so the checks on who may see what, conflicts, history, and publishing work the same on every database
- **Where it's stored:** the site's storage provider decides, and the contract returns the same documents from every one. Whoever saves never knows where. See [Storage providers](#storage-providers)
- **A new database:** install a storage provider app for it, and nothing else changes

| Contract | Does |
| :--- | :--- |
| Storage | Reads, saves, lists, and deletes documents, and returns only what the reader may see |
| Media | Uploads, deletes, and lists files, and gives each file's address |

Every read says who's asking: a visitor, a signed-in account, or an app. The gateway leaves out the private documents and private fields that reader may not see, so no other code has to. See [Public and private](data-model.md#public-and-private).

### Operations

The storage and media contracts have twelve operations between them: eleven of `gateway.storage` and `upload` of `gateway.media`. Each one takes `reader`, who's asking, and returns only what that reader may see:

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `get` | An `@id`, or a `url`, old addresses in `previousUrls` included | One document, or nothing |
| `list` | A `@type`, a `filter`, a sort, and a limit, or a search's words in `query` | The fields a list shows, for each document. With `query`, the documents that match, best match first |
| `save` | Documents, like a page and its blocks, each with the `dateModified` it was opened at, for a change to a live page that should go live later, a `publishAt`, and for a [change set](data-model.md#change-sets), its `changeSet` | The saved documents, or a conflict that names the documents someone else saved in between |
| `publish` | An `@id`, or a change set's, which publishes every document in it, and for a scheduled change, the `revision` to publish | The published document and its blocks, with each media record they use that was never published, after [`gateway.deploy.update`](apps.md#the-deploy-contract) answers. Publishing a layout or a template changes every page that uses it |
| `archive` | An `@id` | Done. Its blocks are archived with it, and the uses of it are marked. The CMS checks the links first, as [Archive and delete](data-model.md#archive-and-delete) says. Archiving an open change set discards it |
| `restore` | An archived document's `@id` | The document as it was |
| `delete` | An archived document's `@id` | Done. The document, its blocks, its revisions, and its marked uses are gone for good, and for media, the file too. A person calls it, or the CMS after `archiveKeptDays` |
| `urls` | Nothing, from a visitor or an account | The address of every page and post, drafts and archived ones included, with its old addresses, and no content. A page or post from a file at one of these addresses isn't shown |
| `history` | An `@id` | Its revisions, newest first |
| `upload` | A media file | Its media record, with the file's address |
| `usage` | Nothing | The content database's size and its service's size limit, in bytes. On D1, the size is the `size_after` every query reports |
| `publishDue` | Nothing, from an account | The `@id` of every row it published: each scheduled change whose time has come, with its blocks and new media. The site's scheduled task calls it |

- **Errors:** a conflict on `save`, and the gateway's `denied` and `failed`, which any operation can return. See [A fixed shape](gateway.md#a-fixed-shape)
- **Scheduled change:** `save` with a `publishAt` stores the document as a revision only, so the live page and the draft stay as they are. The site's scheduled task calls `publishDue`, which publishes each revision whose time has come, with the page's blocks as they are then, and leaves a draft saved after the revision as it is. A page that was never published uses `datePublished` instead
- **All or nothing:** `save` and `publish` write a page and its blocks together, or not at all. On D1 that's `batch()`, and elsewhere a transaction
- **Reading:** the live loader uses `get` and `list`, and fills in references. Nothing else reaches a service: no block, component, theme, or app queries the database itself
- **Filter:** `list` takes the same `filter` a [collection](content-types.md#collections-categories-and-tags) stores: rules, each a field, a comparison, and a value, matching all or any. A collection page, a dynamic block, and the MCP server all filter this way, and the storage code turns it into the query of the provider's SQL dialect
- **Every content type:** the same operations serve pages, posts, every app's content type, layouts, templates, collections, and change sets. A new content type needs no new operation
- **Limit:** the limit is part of the connection, never a row, because the host's plan is not content. On D1 it is 500 MB, the free plan's, until the site's `storage` config gives the paid plan's, so the warning comes early rather than late. A storage provider app declares its own in [`limit`](apps.md#a-storage-provider)
- **Space:** when `usage` passes 80% of the limit, the editor tells the people with the `settings` permission, and offers a lower `revisionsKept` that brings the database to 50%. It saves only when one of them accepts, and nothing is deleted before that
- **Search:** `list` with a `query` returns the search results. The storage code searches with the provider's own search, like a full-text index on SQLite, which [setup](#setup) creates and every save updates

A site chooses a service for its content and one for its media, each on its own:

| Content | Media |
| :--- | :--- |
| D1 | R2 |
| A SQLite file | A folder on the disk |
| Turso | S3 |
| Any storage provider app | Any media provider app |

The gateway gives each media file as an address that the browser fetches directly from storage or its CDN. Only a service without public addresses serves media through the site, inside the gateway's media contract.

### Reading from an app

An app's server code reads with `get` and `list`, and never says who's asking: the gateway treats every call as that app's, and returns what its [`permissions`](apps.md#permissions) allow:

```ts
import { gateway } from '@morphemecms/cms/gateway'

const { ok, value } = await gateway.storage.list({ type: 'Event', sort: { field: 'startDate', direction: 'asc' }, limit: 10 })
const event = await gateway.storage.get({ id: 'e4k9' })
```

- **A type to list:** an app's `list` names a `@type`, and without one it returns `denied`
- **Permitted types:** drafts, archived and private documents included, and `creativeWorkStatus` tells them apart
- **Other types:** only published, public documents, as a visitor gets them
- **Only the app's own code:** a call from anywhere else, like a block, returns `denied`
- **Rate limit:** 600 reads a minute for each app, and a call over it returns `rate-limited`. A host with many servers can count each one by itself. Morpheme's choice
- **GitHub:** the Worker reads the repository with its `GITHUB_PUBLISH_TOKEN` secret. Without it, an app reads only what a database holds, and on a site without a database, its reads return `failed`

### Saving from an app

An app's server code saves drafts with `save`, of the types its [`permissions`](apps.md#permissions) list with `save`:

```ts
const { value: current } = await gateway.storage.get({ id: 'e4k9' })
const { ok, error } = await gateway.storage.save([
  { document: { ...current, name: 'Summer concert' }, openedAt: current.dateModified },
])
```

The code never says who's asking: the gateway treats every call as that app's, takes one copy of what the code passes, and checks and saves only that copy. `save` takes a list of changes, each a `document` and the `dateModified` it was opened at in `openedAt`, `null` for a new one. Any other field, like `publishAt`, and any option, like `changeSet`, is refused. One change that breaks a rule refuses the whole save with `denied`:

- **Types:** the app lists the document's `@type`, and a save never changes it, also not that of an archived document
- **Never saved:** whatever it lists, no app saves a `SoftwareApplication`, the install records, settings, and automations, a `Person`, a `Role`, the `WebSite`, an `AgreeAction`, a change set, an `UpdateAction`, or the cookie list
- **Status:** a save never changes `creativeWorkStatus`, and a new document is `Draft`. An app can't publish, schedule, archive, or bring back a page, or save an archived document
- **Addresses:** an app gives an address only to a new document. One that exists keeps its `url` and `previousUrls`, and a published or scheduled one its `datePublished` too. A new address starts and ends with `/`, isn't in use, old addresses included, and a page or post has one. A block or a media record gets none. Until a person saves or publishes it, an app's draft takes no page's place on the site
- **Fields:** the fields the CMS reads keep their kinds, like `text` as text and `keywords` as a list, and a placed block is one the editor knows
- **Blocks and media:** the blocks a document places are saved with it, when they're an `ItemList`, a `WebPageElement`, or a `SearchAction`, and so are its new media records. A block of any other type needs its own entry in `permissions`
- **Only its own:** an app changes a block or a media record only when every document that uses it is one the app may save, and no [scheduled change](data-model.md#drafts-and-history) uses it, because that change would publish the edit. A block whose type it doesn't list also needs one of those documents to place it, and it changes a media record that exists only when it lists the type
- **Placing:** a `::block{#id}` line names a new block, or one that only documents the app may save place
- **History:** an app's saves never remove a revision a person saved. See [Drafts and history](data-model.md#drafts-and-history)
- **Limits:** 60 saves a minute for each app, and a call over it returns `rate-limited`. A save holds at most 1 MiB, and a larger one returns `failed`. Morpheme's choice
- **GitHub:** on a site without a database, a save is one commit of drafts, in the [files](#storage-providers) below. On a site with a database and the GitHub [fallback](#storage-providers), new documents go to the database, and the gateway checks the repository's files first, so a save never shadows one. An app saves no page or post that is kept in a file, and no block on one. Both need the Worker's `GITHUB_PUBLISH_TOKEN` secret, and without it `save` returns `failed`
- **What the repository can't take:** on a site without a database, `save` also returns `denied` for:
  - private data, like a `Message`, a `ReserveAction`, or a `Person`'s `email` inside another document, so an app for bookings or leads needs a database
  - a page or a post
  - a block or a media record without the document that places it
  - a `@type` that isn't letters and digits starting with a capital, at most 64, or whose folder holds other files, like a list of your own, `apps`, or `testimonials`
  - a new `@id` that doesn't start with a letter or a digit, or is longer than 100 characters, and two that differ only in case
- **Limits on files:** on a site without a database, a file an app's save would make larger than 500 KB returns `failed`, and a repository with 500 data files takes no new one from an app. Morpheme's choice
- **A file that can't be read:** when the gateway can't read a file it has to check, `save` returns `failed` until the file is fixed

### Storage providers

A storage provider is what the gateway's storage contract stores documents with. The contract speaks one format, documents, and each provider keeps them its own way. Two providers are part of the gateway, because the CMS needs one to work: they aren't apps and need no install. Every other provider is an app. A [media provider](#media-providers) does the same for files. To add one, see [Write a provider](providers.md).

| Provider | Keeps content as | After a save | Comes from |
| :--- | :--- | :--- | :--- |
| Database | One row per document in SQLite, which is D1 on Cloudflare | The change shows in seconds, with no build, unless the host builds pages as HTML. See [Saving](#saving) | The gateway |
| GitHub | Markdown files with front matter for pages and posts, and JSON files for globals and settings, in the site's repository | The save is a commit, and the change shows when the host's build is done | The gateway |
| Another database | As the database provider, in the database the app connects | As the database provider | A storage provider app |

- **The GitHub provider translates:** it writes each page as a Markdown file and reads it back as a document, as [`morpheme import`](cli.md) and `morpheme export` do. It does the same with the footer and colors files. The editor, the MCP server, and apps see documents only, never the files
- **Data files:** on GitHub, each header is `src/data/headers/<id>.json` and each menu `src/data/menus/<id>.json`, a JSON-LD `@graph` of the document, its blocks, and their images. The footer is `src/data/footer.json`, the colors are `src/data/colors.json`, the [cookie list](content-types.md#cookie-list) is one file per cookie in `src/data/cookie-list/`, and the header the site uses by default is in `src/data/site.json`. A change that isn't published waits under `src/drafts/data/`, an archived header or menu stays in its file with `creativeWorkStatus` `Archived`, and the file's history in git is the document's. What a data file holds can't be scheduled
- **Apps' documents:** a document of any other type that an app [saves](#saving-from-an-app) is a file of its own, `src/data/<types>/<id>.json`, where `<types>` is the `@type` in lowercase and plural, with a hyphen between words: an `Event` is in `src/data/events/`, and a `LocalBusiness` in `src/data/local-businesses/`. It's the same `@graph`, with the blocks the document places and the media it uses, and its draft waits under `src/drafts/data/`, so a visitor sees it only once a person publishes it
- **Private data:** a `Message`, a booking, and every other private document is never saved to the repository, so a site that keeps them needs a database
- **Choosing:** the site's `src/site/config.ts` names the providers in `storage`, like `storage: { content: 'd1', fallback: 'github' }`. Morpheme has no default: the way you install a site writes the line, and the site's configuration check fails without it. `content` is `'d1'` for Cloudflare's database, `'sqlite'` for a SQLite file, `'github'`, or the name of a storage provider app, and `fallback` is `'github'` or left out. The choice is in code because the site reads it before the database exists
- **A fallback:** the GitHub provider may sit next to a database as a fallback, and no other pair is allowed. The gateway saves a document where it already lives, a new document goes to the primary, and when the primary refuses a document, like a page with a block it can't hold yet, the fallback takes it. This is Morpheme's choice, so every page stays editable on a site that has both, and the editor, the MCP server, and apps never see which provider holds a document
- **The editor sends Markdown until the 0.21 page editor works on documents:** the editor sends a page's Markdown, and the footer, the colors and the cookie list as their files, and the gateway gives each to the provider that holds it. The GitHub provider writes each as it was sent, in one commit, so a page that a database can't hold yet still saves, as a file. Apps and the MCP server send documents. A save that changes something the database holds and also a file in git, like a picture or the list of installed apps, is a save to the database and a commit until the gateways keep those files too
- **One database:** a site has one database provider, because two would split its content. The site's configuration check fails when `src/site/config.ts` names two

A storage provider app, for another database, doesn't implement the twelve operations. It gives Morpheme a connection, and the storage code runs every operation on it, so a provider can't change who sees what:

| Part | Holds |
| :--- | :--- |
| `dialect` | The SQL the database speaks. `sqlite` is the first. Another dialect is added to the storage code first |
| `run` | One statement with its arguments, and its rows back |
| `batch` | Several statements that succeed or fail together |

- **Atomic transactions are required:** `batch` must be all or nothing, so a page and its blocks save together or not at all. A provider that can't do that isn't accepted, because a half-saved page would leave a published block with no page
- **Declared, not coded:** like a [backup destination](apps.md#a-backup-destination), a provider declares its `hosts`, how the admin connects (`auth`), and a request template for `run` and `batch`. No code of the provider runs on the site, and Morpheme's own code makes each request
- **Credentials:** a token or key is a `secret` setting. It never reaches a browser, and only the storage code reads it
- **Permissions at install:** before it's installed, the editor lists the provider's hosts and what it can do, like "Reads and writes every document and file of your site at api.example-db.com". Morpheme shows the permissions and takes no responsibility for the platform behind them
- **Not encrypted:** live content is stored as it is, because the database has to filter and search it. Encryption of what's stored is the database host's, and [backups](backups.md) are encrypted by Morpheme before they leave the site
- **Naming it:** `storage: { content: 'my-provider-id' }` in `src/site/config.ts` names the app's id
- **Moving:** switching provider copies the content over with `morpheme export` and `morpheme import`, and the old database is left as it was

### Media providers

A media provider is an app that connects Morpheme's media contract to a place for files, like Dropbox, a bucket, or an image service. An app for R2, a folder on the disk, or S3 is one. It's declared like a [storage provider](#storage-providers) and runs no code on the site: the gateway makes each request.

| Operation | The provider's request template | Does |
| :--- | :--- | :--- |
| `put` | `put` | Saves a file under a path |
| `delete` | `delete` | Removes the file at a path |
| `list` | `list` | Lists the files under a path, with their sizes |
| `address` | `address` | The address the browser fetches a file from, like a CDN's, for a path. Without one, the site serves the file |
| `transform` | `transform` | Optional. An address for the file at a width and a format |

- **Transform:** a URL template that may use `{path}`, `{width}`, `{height}`, `{format}`, `{quality}`, and `{fit}`, like `https://cdn.example.com/{path}?w={width}&f={format}`. With one, the site asks for the sizes a block needs, from its `columnSpan` and `breakpoints`, in `avif` or `webp`, and writes them as `srcset`. Nothing is stored for them
- **Without a transform:** Morpheme makes the smaller sizes itself when a file is uploaded, as WebP at the widths the layouts use, and saves them next to the original with `put`. The browser never has to downsize a file for the provider
- **Originals stay:** the file a person uploaded is never changed. A transform reads it, and a copy is always a copy
- **Permissions at install:** the editor lists the provider's hosts and says it reads and writes all of the site's files, public and private. Morpheme shows the permissions and takes no responsibility for the platform
- **Private files:** a provider with no way to keep a file private isn't offered for a site's private media, and the site serves those itself
- **Credentials:** secret settings, as for a storage provider

## Setup

- **Choosing services:** the site's `src/site/config.ts` names the apps that fill in the gateway's contracts: its content service and its media service, like `storage: { content: 'd1', media: 'r2' }`, its host for code changes, like `deploy: { provider: 'cloudflare', pages: 'cached' }`, and the host's backup source, like `backup: 'd1-time-travel'`. See [The deploy contract](apps.md#the-deploy-contract). The choice is in the site's code, because the site reads it before the database exists. Keys and addresses are the host's secrets and bindings, never in the code
- **Tables:** the site's Worker creates the database's tables, `rows` and `revisions`, and the rows with fixed `@id`s, like `site` and `footer`, because the first deploy creates the database and nothing can set it up before. Its scheduled task does it, and so does a save, never a visitor's request. Until then a page from the database isn't found. It only creates what's missing and never overwrites a row. For a SQLite file, `morpheme setup` does the same. It records the data model's version in `schemaVersion` on the `site` row, like `"1"`, so running it again on a newer Morpheme updates the tables and changes nothing that's already up to date
- **Changes to the data model:** setup adds the tables a newer Morpheme needs, and `morpheme migrate` rewrites the documents that use an older form of a block
- **On your computer:** `morpheme dev` runs the site with a SQLite file, `.morpheme/site.sqlite`, and a media folder, `.morpheme/media/`, so you need no account at a host

## Reading

Sites, themes, and apps read content with Astro's `getLiveCollection()` and `getLiveEntry()`. One live loader serves every service, through the gateway's storage contract.

- `getLiveCollection()` reads the entries' rows with SQL, and only the fields a list shows. The filter, like `{ keywords: 'recipes', limit: 3 }`, sorts and filters them in the database
- `getLiveEntry()` reads one whole entry, like a post for its own page
- Each result has a `cacheHint`, which the page passes to `Astro.cache.set()`, so the page is cached at the edge

Each layer has one job, so a reference is filled in once, the same way on every service:

| Layer | Returns |
| :--- | :--- |
| Storage contract | Each document as it's stored, with references like `{ "@id": "m1fa" }`, without what the reader may not see |
| Live loader | The entry with every reference filled in from the rows it points to, like an image's `contentUrl` and `description`, or a page's `name` and `url` |

- **Themes and apps:** get entries with their references filled in, and never look one up themselves
- **The editor and the MCP server:** read through the gateway's storage contract, so they see and save references, never copies
- **A missing reference:** when what an entry points to is deleted, the loader leaves the entry out
- **One query:** the loader fills in every reference on a page with one query to the rows

How a page reaches a visitor is the host's [`pages` setting](apps.md#cached-or-html). With `'cached'`, the default, a page is rendered on its first visit and cached at the edge, and publishing clears the cached pages that show the change, so it shows within seconds. The host's adapter renders them, as [Rendering pages on a host](apps.md#rendering-pages-on-a-host) describes.

## Saving

The editor, the MCP server, and apps save through the gateway's storage contract. Astro only reads, so saving is the gateway's own operation. A save does three things, in order:

1. Checks that the document hasn't changed since the writer opened it. Every save names the `dateModified` it started from, and when someone else saved in between, the gateway's storage contract refuses the save and nothing is lost
2. Writes the document's `data`, and the rows of the blocks it places, with a revision of each row that changed, in one transaction
3. Leaves the live version in `published` alone, so the site doesn't change

A save can name a [change set](data-model.md#change-sets), which groups drafts so one `publish` of the set makes them all live together.

Publishing copies `data` into `published` in one transaction, and the gateway hands the changed `@id`s to [`gateway.deploy.update`](apps.md#the-deploy-contract), which makes the change show. Publishing a layout or a [template](templates.md) changes every page that uses it. See [Drafts and history](data-model.md#drafts-and-history).

With `pages: 'cached'`, a publish clears the cache with one request. A site's Worker has the limits of Cloudflare's free plan for this, five purge requests a minute and 100 tags in each, whatever plan the account is on. A publish that changes more than 100 documents therefore clears every page with one tag instead of only the changed ones, and the pages are drawn again on their next visit.

When the host refuses a purge, the gateway keeps its tags in the database, and the Worker's run each minute sends all kept tags again in one request, or the one tag every page carries when there are more than 100. A page that a refused purge left in the cache is then stale for about a minute. The kept tags live in the `purges` table that [setup](#setup) creates, also on a database made before.

With the database provider, a save never starts a build. With `pages: 'cached'`, a publish doesn't either: Astro draws a page on its first visit and the cache keeps it until the next publish, and after a publish the host's app requests the page once, so the cache holds the finished page before the first visitor. With `'html'`, a publish builds the pages it changes. With the GitHub provider a save is a commit, and the host's build makes the change visible.

Nothing writes content any other way, and an app saves its own content types through the gateway's storage contract too.

## Images

Images are resized by the media provider's `transform`, or, without one, when you upload them, because Astro can't resize them while it renders a page. The site works out the sizes each image needs from the block's `columnSpan` and `breakpoints`. See [Every image is an ImageObject](media.md#every-image-is-an-imageobject).

## JSON-LD

The site writes one schema.org JSON-LD graph per page from the stored data: the `WebSite`, the organization, the page with its own type, and its `BreadcrumbList`. Each `@id` becomes a full address, and each reference becomes the full object. Morpheme's own fields are left out. See [Published data](data-model.md#published-data). A page with `noindex` gets no JSON-LD.

## Read more

- [Data model](data-model.md), for every field, type, and block that's stored
- [Blocks](blocks.md), for how a block shows its entries
- [Live content collections](https://docs.astro.build/en/guides/content-collections/) in Astro's docs, for `getLiveCollection()`, `getLiveEntry()`, and live loaders
- [D1](https://developers.cloudflare.com/d1/) in Cloudflare's docs, for the SQLite database on Cloudflare
- [Purge cache](https://developers.cloudflare.com/workers/cache/purge/) in Cloudflare's docs, for a Worker's purge by tag and its limits
- [schema.org](https://schema.org), for every field and type name

## What's missing

- Apps saving a page or a post that is kept in a file: a page file keeps no `@id`.
- Whether a request made after a publish fills the edge cache on every host.
- A test of a busy site on D1's free plan: how many rows a page view reads, whether the free limits hold, and how fast history grows, which checks the default of 50 for `revisionsKept`.

## Open questions

None.
