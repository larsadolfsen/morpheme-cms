# Reading and saving

Your site and your app read and save content through the gateway's storage contract

## Reading

Sites, themes, and apps read content with Astro's `getLiveCollection()` and `getLiveEntry()`. One live loader, the code that fetches content for Astro, serves every service. It reads through the gateway's storage contract, the fixed set of operations for content.

- **`getLiveCollection()`:** reads the entries' rows with SQL, and only the fields a list shows. The filter, like `{ keywords: 'recipes', limit: 3 }`, sorts and filters them in the database
- **`getLiveEntry()`:** reads one whole entry, like a post for its own page
- **`cacheHint`:** comes with each result. The page passes it to `Astro.cache.set()`, so the page is cached at the edge

### References

A reference points to another document by its `@id`. Each layer has one job, so a reference is filled in once, the same way on every service:

| Layer | Returns |
| :--- | :--- |
| Storage contract | Each document as it's stored, with references like `{ "@id": "m1fa" }`, without what the reader may not see |
| Live loader | The entry with every reference filled in from the rows it points to, like an image's `contentUrl` and `description`, or a page's `name` and `url` |

- **Themes and apps:** get entries with their references filled in, and never look one up themselves
- **The editor and the MCP server:** read through the gateway's storage contract, so they see and save references, never copies
- **A missing reference:** when what an entry points to is deleted, the loader leaves the entry out
- **One query:** the loader fills in every reference on a page with one query to the rows

### How a page reaches a visitor

The host's [`pages` setting](../gateway/deploy.md#cached-or-html) decides. With `'cached'`, the default, a page is rendered on its first visit and cached at the edge. Publishing clears the cached pages that show the change, so it shows within seconds. The host's adapter renders the pages. See [Rendering pages on a host](../gateway/deploy.md#rendering-pages-on-a-host).

With `'html'`, every publish builds every page as HTML, and the change shows when the build is done.

## Saving

The editor, the MCP server, and apps save through the gateway's storage contract. Astro only reads, so saving is the gateway's own operation. An app saves its own content types this way too, and nothing writes content any other way.

A save does three things, in order:

1. Checks that the document hasn't changed since the writer opened it. Every save names the `dateModified` it started from. When someone else saved in between, the storage contract refuses the save, and nothing is lost
2. Writes the document's `data`, and the rows of the blocks it places, with a revision of each row that changed, in one transaction
3. Leaves the live version in `published` alone, so the site doesn't change

A save can name a [change set](status-and-history.md#change-sets), which groups drafts so one `publish` of the set makes them all live together.

### Publishing

Publishing copies `data` into `published` in one transaction. The gateway then hands the changed `@id`s to [`gateway.deploy.update`](../gateway/deploy.md#the-deploy-contract), which makes the change show. Publishing a layout or a [template](../develop/templates.md) changes every page that uses it. See [Drafts and history](status-and-history.md#drafts-and-history).

When a change needs a build:

| Site | A save | A publish |
| :--- | :--- | :--- |
| Database provider, `pages: 'cached'` | No build | No build |
| Database provider, `pages: 'html'` | No build | Builds every page |

With the GitHub provider, a save is a commit, and the host's build makes the change visible.

With the database provider and `'cached'`, Astro draws a page on its first visit, and the cache keeps it until a publish changes it, and for an hour at most. After a publish, the host's app requests the page once, so the cache holds the finished page before the first visitor.

### Clearing the cache

With `pages: 'cached'`, a publish clears the cache with one request, called a purge. Each cached page has tags for what it reads, and the purge names the tags of what changed.

- **Limits:** a site's Worker has the limits of Cloudflare's free plan for this, whatever plan the account is on: five purge requests a minute, and 100 tags in each
- **More than 100 documents:** a publish that changes more than 100 clears every page with one tag, instead of only the changed ones. The pages are drawn again on their next visit
- **When the host refuses a purge:** the gateway keeps its tags in the database. The Worker runs each minute, and sends all kept tags again in one request, or the one tag every page carries when there are more than 100. So a page that a refused purge left in the cache is out of date for about a minute, and for an hour at most
- **Where the tags are kept:** in the `purges` table that [setup](overview.md#setup) creates, also on a database made before

## Reading from an app

An app's server code reads with `get` and `list`:

```ts
import { gateway } from '@morphemecms/cms/gateway'

const { ok, value } = await gateway.storage.list({ type: 'Event', sort: { field: 'startDate', direction: 'asc' }, limit: 10 })
const event = await gateway.storage.get({ id: 'e4k9' })
```

The code never says who's asking. The gateway treats every call as that app's, and returns what its [`permissions`](../apps/permissions.md#permissions) allow:

- **A type to list:** an app's `list` names a `@type`. Without one, it returns `denied`
- **Permitted types:** the app gets every document of the type, drafts, archived, and private ones included. `creativeWorkStatus` tells them apart
- **Other types:** only published, public documents, as a visitor gets them
- **Only the app's own code:** a call from anywhere else, like a block, returns `denied`
- **Rate limit:** 600 reads a minute for each app. A call over it returns `rate-limited`. A host with many servers can count each one by itself. This is Morpheme's choice
- **GitHub:** the Worker reads the repository with its `GITHUB_PUBLISH_TOKEN` secret. Without it, an app reads only what a database holds, and on a site without a database, its reads return `failed`

## Saving from an app

An app's server code saves drafts with `save`, of the types its [`permissions`](../apps/permissions.md#permissions) list with `save`:

```ts
const { value: current } = await gateway.storage.get({ id: 'e4k9' })
const { ok, error } = await gateway.storage.save([
  { document: { ...current, name: 'Summer concert' }, openedAt: current.dateModified },
])
```

`save` takes a list of changes. Each has two fields:

- **`document`:** the document to save
- **`openedAt`:** the `dateModified` it was opened at, or `null` for a new one

Any other field, like `scheduledTime`, and any option, like `changeSet`, is refused.

The code never says who's asking. The gateway treats every call as that app's, takes one copy of what the code passes, and checks and saves only that copy. When one change breaks a rule below, the whole save is refused. The error is `denied`, unless the rule names another one, like `failed`.

### What an app can save

- **Types:** the app lists the document's `@type`. A save never changes the `@type`, not even that of an archived document
- **Never saved:** whatever it lists, no app saves any of these:
  - a `SoftwareApplication`: the install records, settings, and automations
  - a `Person` or a `Role`
  - the `WebSite`
  - an `AgreeAction`
  - a change set, an `UpdateAction`
  - the cookie list
- **Status:** a save never changes `creativeWorkStatus`, and a new document is `Draft`. With `save`, an app can't publish, unpublish, schedule, archive, or bring back a page, or change an archived document or one with a [publish time](status-and-history.md#schedule)
- **Fields:** the fields the CMS reads keep their kinds, like `text` as text and `keywords` as a list. A placed block is one the editor knows
- **History:** an app's saves never remove a revision a person saved. See [Drafts and history](status-and-history.md#drafts-and-history)

### Addresses

- **Only for new documents:** an app gives an address only to a new document. One that exists keeps its `url` and `previousUrls`, and a published one keeps its `datePublished` too
- **A new address:** starts and ends with `/`, and isn't in use, old addresses included
- **Who has one:** a page or post must have an address. A block or a media record gets none
- **Drafts:** until a person saves or publishes it, an app's draft takes no page's place on the site

### Blocks and media

- **Saved together:** the blocks a document places are saved with it when they're an `ItemList`, a `WebPageElement`, or a `SearchAction`. So are its new media records. A block of any other type needs its own entry in `permissions`
- **Only its own:** an app changes a block or a media record only when both of these are true:
  - every document that uses it is one the app may save
  - no page with a [publish time](status-and-history.md#schedule) uses it, because the edit would go live at that time
- **A block whose type it doesn't list:** also needs one of those documents to place it
- **A media record that exists:** an app changes it only when it lists the type
- **Placing:** a `::block{#id}` line names a new block, or a block placed only by documents the app may save

### Limits

- **Saves:** an app can save as often as it needs. Each running copy of the server runs one of an app's saves at a time, and the rest wait their turn in the order they came, so an import leaves room at the database for the visitors' pages. Each visitor has one save in that line at a time, so a visitor who sends many doesn't hold up the others
- **Many documents:** an app that imports many sends them a few at a time, and splits them over several requests, because a request has [a time limit](../gateway/incoming.md#what-the-code-gets). On a site that saves to GitHub, [GitHub's own limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) apply, and a save it refuses returns `failed`
- **Size:** a save holds at most 1 MiB. A larger one returns `failed`

These limits are Morpheme's choice.

### On GitHub

- **Without a database:** a save is one commit of drafts, in the repository's [files](../gateway/storage-providers.md#storage-providers). A page or a post goes to its [page file](../gateway/storage-providers.md#page-files), and a change to a published one waits until a person publishes it
- **With a database and the GitHub [fallback](../gateway/storage-providers.md#storage-providers):** new documents go to the database. The gateway checks the repository's files first, so a save never shadows one. An app saves no page or post that is kept in a file, and no block on one
- **Token:** both kinds of site need the Worker's `GITHUB_PUBLISH_TOKEN` secret. Without it, `save` returns `failed`
- **A file that can't be read:** when the gateway can't read a file it has to check, `save` returns `failed` until the file is fixed

On a site without a database, `save` also returns `denied` for what the repository can't take:

- private data, like a `Message`, a `ReserveAction`, or a `Person`'s `email` inside another document. So an app for bookings or leads needs a database
- a page or a post that the site's build can't read, like a post without a `datePublished`, a page without a `name`, a field of the wrong kind, or an image in the text with no address on the site, like `![](photo.jpg)`
- a page or a post that shares its ID, or a block's, with another page's file, while the editor waits for an answer about which one is the [original](../gateway/storage-providers.md#page-files)
- a page or a post with something its page file has no place for, like an `author`, a `VideoObject`, or a block inside a block. Nothing is left out without an error
- a new page or post whose `url` can't be a file name: each part starts with `a` to `z` or a digit, takes those, hyphens, and underscores, at most 100 characters, and isn't `index`. A `url` has one to four parts. It isn't the file name of another page or post, or an address the site uses itself, like `/blog/` or one below `/editor/`
- a new `description` for an image that another page's file shows too, because each file keeps its own
- a new block or media record without the document that places it
- a `@type` that isn't letters and digits starting with a capital, at most 64
- a `@type` whose folder holds other files, like a list of your own, `apps`, or `testimonials`
- a new `@id` that doesn't start with a letter or a digit, or is longer than 100 characters, and two that differ only in case

A new image in a page file gets its `@id` from its `contentUrl` in the first save, whatever `@id` the app sent, and it never changes after that. An image with another `contentUrl` is a new image. `save` returns each document with its `@id`.

Files on such a site have limits too, which are Morpheme's choice:

- **File size:** when an app's save would make a file larger than 500 KB, it returns `failed`
- **Number of files:** a repository with 500 data files takes no new one from an app

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
