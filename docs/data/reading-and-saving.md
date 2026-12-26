# Reading and saving

Your site and your app read and save content through the gateway's storage contract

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

How a page reaches a visitor is the host's [`pages` setting](../gateway/deploy.md#cached-or-html). With `'cached'`, the default, a page is rendered on its first visit and cached at the edge, and publishing clears the cached pages that show the change, so it shows within seconds. The host's adapter renders them, as [Rendering pages on a host](../gateway/deploy.md#rendering-pages-on-a-host) describes.

## Saving

The editor, the MCP server, and apps save through the gateway's storage contract. Astro only reads, so saving is the gateway's own operation. A save does three things, in order:

1. Checks that the document hasn't changed since the writer opened it. Every save names the `dateModified` it started from, and when someone else saved in between, the gateway's storage contract refuses the save and nothing is lost
2. Writes the document's `data`, and the rows of the blocks it places, with a revision of each row that changed, in one transaction
3. Leaves the live version in `published` alone, so the site doesn't change

A save can name a [change set](status-and-history.md#change-sets), which groups drafts so one `publish` of the set makes them all live together.

Publishing copies `data` into `published` in one transaction, and the gateway hands the changed `@id`s to [`gateway.deploy.update`](../gateway/deploy.md#the-deploy-contract), which makes the change show. Publishing a layout or a [template](../develop/templates.md) changes every page that uses it. See [Drafts and history](status-and-history.md#drafts-and-history).

With `pages: 'cached'`, a publish clears the cache with one request. A site's Worker has the limits of Cloudflare's free plan for this, five purge requests a minute and 100 tags in each, whatever plan the account is on. A publish that changes more than 100 documents therefore clears every page with one tag instead of only the changed ones, and the pages are drawn again on their next visit.

When the host refuses a purge, the gateway keeps its tags in the database, and the Worker's run each minute sends all kept tags again in one request, or the one tag every page carries when there are more than 100. A page that a refused purge left in the cache is then stale for about a minute. The kept tags live in the `purges` table that [setup](overview.md#setup) creates, also on a database made before.

With the database provider, a save never starts a build. With `pages: 'cached'`, a publish doesn't either: Astro draws a page on its first visit and the cache keeps it until the next publish, and after a publish the host's app requests the page once, so the cache holds the finished page before the first visitor. With `'html'`, a publish builds the pages it changes. With the GitHub provider a save is a commit, and the host's build makes the change visible.

Nothing writes content any other way, and an app saves its own content types through the gateway's storage contract too.

## Reading from an app

An app's server code reads with `get` and `list`, and never says who's asking: the gateway treats every call as that app's, and returns what its [`permissions`](../apps/permissions.md#permissions) allow:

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

## Saving from an app

An app's server code saves drafts with `save`, of the types its [`permissions`](../apps/permissions.md#permissions) list with `save`:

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
- **Only its own:** an app changes a block or a media record only when every document that uses it is one the app may save, and no [scheduled change](status-and-history.md#drafts-and-history) uses it, because that change would publish the edit. A block whose type it doesn't list also needs one of those documents to place it, and it changes a media record that exists only when it lists the type
- **Placing:** a `::block{#id}` line names a new block, or one that only documents the app may save place
- **History:** an app's saves never remove a revision a person saved. See [Drafts and history](status-and-history.md#drafts-and-history)
- **Limits:** 60 saves a minute for each app, and a call over it returns `rate-limited`. A save holds at most 1 MiB, and a larger one returns `failed`. Morpheme's choice
- **GitHub:** on a site without a database, a save is one commit of drafts, in the [files](../gateway/storage-providers.md#storage-providers) below. On a site with a database and the GitHub [fallback](../gateway/storage-providers.md#storage-providers), new documents go to the database, and the gateway checks the repository's files first, so a save never shadows one. An app saves no page or post that is kept in a file, and no block on one. Both need the Worker's `GITHUB_PUBLISH_TOKEN` secret, and without it `save` returns `failed`
- **What the repository can't take:** on a site without a database, `save` also returns `denied` for:
  - private data, like a `Message`, a `ReserveAction`, or a `Person`'s `email` inside another document, so an app for bookings or leads needs a database
  - a page or a post
  - a block or a media record without the document that places it
  - a `@type` that isn't letters and digits starting with a capital, at most 64, or whose folder holds other files, like a list of your own, `apps`, or `testimonials`
  - a new `@id` that doesn't start with a letter or a digit, or is longer than 100 characters, and two that differ only in case
- **Limits on files:** on a site without a database, a file an app's save would make larger than 500 KB returns `failed`, and a repository with 500 data files takes no new one from an app. Morpheme's choice
- **A file that can't be read:** when the gateway can't read a file it has to check, `save` returns `failed` until the file is fixed

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
