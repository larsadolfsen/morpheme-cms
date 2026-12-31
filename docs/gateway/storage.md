# Storage contract

The site reads and saves all its content through one contract, whatever database it uses

An app reads its next ten events:

```ts
import { gateway } from '@morphemecms/cms/gateway'

const { ok, value } = await gateway.storage.list({ type: 'Event', sort: { field: 'startDate', direction: 'asc' }, limit: 10 })
```

An app never says who's asking, because the gateway knows which app calls. See [Reading from an app](../data/reading-and-saving.md#reading-from-an-app).

## Storage contract

A contract is a fixed set of operations for one job. The [gateway](overview.md) has one for content and one for files, and together they handle every read and every save, wherever the site is hosted: on Cloudflare, a server, Firebase, Azure, or AWS.

| Contract | In code | Does |
| :--- | :--- | :--- |
| Storage | `gateway.storage.*` | Reads, saves, lists, and deletes documents, and returns only what the reader may see |
| Media | `gateway.media.*` | Uploads, deletes, and lists files, and gives each file's address |

- **No direct access:** the site, themes, apps, the editor, and the MCP server never reach a service directly
- **One set of checks:** the gateway's own storage code runs every operation, so the checks on who may see what, conflicts, history, and publishing work the same on every database
- **Where it's stored:** the site's storage provider decides, and the contract returns the same documents from every one. Whoever saves never knows where. See [Storage providers](storage-providers.md#storage-providers)
- **Who's asking:** every read says it: a visitor, a signed-in account, or an app. The gateway leaves out the private documents and private fields that reader may not see, so no other code has to. See [Public and private](../data/public-and-private.md)

### Operations

The storage and media contracts have thirteen operations between them: twelve of `gateway.storage` and `upload` of `gateway.media`. Each one takes `reader`, who's asking, and returns only what that reader may see:

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `get` | An `@id`, or a `url`, old addresses in `previousUrls` included | One document, or nothing. For a visitor, the address of an unpublished page returns the page its [visitors are sent to](../data/status-and-history.md#redirect) |
| `list` | A `@type`, a `filter`, a sort, and a limit, or a search's words in `query` | The fields a list shows, for each document. With `query`, the documents that match, best match first |
| `save` | Documents, like a page and its blocks, each with the `dateModified` it was opened at, and for a [change set](../data/status-and-history.md#change-sets), its `changeSet` | The saved documents, or a conflict that names the documents someone else saved in between |
| `publish` | An `@id`, or a change set's, which publishes every document in it | The published document and its blocks, with each media record they use that was never published, after [`gateway.deploy.update`](deploy.md#the-deploy-contract) answers. Publishing a layout or a template changes every page that uses it |
| `unpublish` | The `@id` of a published page, post, item with a page, or promotion, and `redirect`, the `@id` of the live page its [visitors are sent to](../data/status-and-history.md#redirect), if any. A promotion takes no `redirect` | The document, a draft again: `published` is emptied, and `data` keeps the latest draft. The site stops showing it, after `gateway.deploy.update` answers. Its blocks and revisions stay, the version that was live included |
| `archive` | An `@id` | Done. Its blocks are archived with it, and the uses of it are marked. The CMS checks the links first, as [Archive and delete](../data/archive-and-delete.md) says. Archiving an open change set discards it |
| `restore` | An archived document's `@id` | The document as it was |
| `delete` | An archived document's `@id` | Done. The document, its blocks, its revisions, its publish history, and its marked uses are gone for good, and for media, the file too. A person calls it, or the CMS after `archiveKeptDays` |
| `urls` | Nothing, from a visitor or an account | The address of every page and post, drafts and archived ones included, with its old addresses and the ones that [redirect](../data/status-and-history.md#redirect), and no content. A page or post from a file at one of these addresses isn't shown |
| `history` | An `@id` | Its revisions, newest first |
| `publications` | An `@id` | Its [publish history](../data/status-and-history.md#publish-history), newest first: `id`, `operation`, `startTime`, and `agent` for each |
| `upload` | A media file | Its media record, with the file's address |
| `usage` | Nothing | The content database's size and its service's size limit, in bytes. On D1, the size is the `size_after` every query reports |

### Reading

- **Nothing else reaches a service:** the live loader, the code that fetches content for Astro, uses `get` and `list`, and fills in references. No block, component, theme, or app queries the database itself
- **Filter:** `list` takes the same `filter` a [collection](../data/pages-and-posts.md#collections-categories-and-tags) stores: rules, each a field, a comparison, and a value, matching all or any. A collection page, a dynamic block, and the MCP server all filter this way. The storage code turns the filter into a query in the SQL the provider speaks
- **Search:** `list` with a `query` returns the search results. The storage code searches with the provider's own search, like a full-text index on SQLite. [Setup](../data/overview.md#setup) creates it, and every save updates it
- **Every content type:** the same operations serve pages, posts, every app's content type, layouts, templates, collections, and change sets. A new content type needs no new operation

### Saving

- **All or nothing:** `save` and `publish` write a page and its blocks together, or not at all. On D1 that's `batch()`, and elsewhere a transaction
- **Schedule:** the storage contract keeps no times. A [schedule](../data/status-and-history.md#schedule) is a [task](incoming.md#tasks). At its time, the gateway calls `publish` or `unpublish`, the same operations a person's click calls
- **Errors:** a conflict on `save`, and the gateway's `denied` and `failed`, which any operation can return. See [A fixed shape](overview.md#a-fixed-shape)

### Space

- **The limit:** is part of the connection, never a row, because the host's plan is not content
  - on D1 it's 500 MB, the free plan's, until the site's `storage` config gives the paid plan's, so the warning comes early rather than late
  - a SQLite file has no limit, so it gives no warning
- **The warning:** when `usage` passes 80% of the limit, the editor tells the people with the `settings` permission. It offers a lower `revisionsKept` that brings the database to 50%
- **Nothing is deleted before a yes:** the lower number is saved only when one of them accepts

### Services

You choose a service for the site's content and one for its media when you install the site, each on its own:

| Content | Media |
| :--- | :--- |
| D1 | R2 |
| A SQLite file | A folder on the disk |
| Turso | S3 |

The gateway gives each public media file as an address that the browser fetches directly from storage or its CDN. Only a service without public addresses serves media through the site, inside the gateway's media contract.

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- How a site names Turso and S3 in `storage`. The names today are on [Storage providers](storage-providers.md#storage-providers) and [Media providers](media.md#media-providers).

## Open questions

None.
