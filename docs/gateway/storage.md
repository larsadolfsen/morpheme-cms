# Storage contract

The site reads and saves all its content through one contract, whatever database it uses

## Storage contract

The [gateway](overview.md) has one storage contract for content and one media contract for files, and together they handle every read and every save, wherever the site is hosted: on Cloudflare, a server, Firebase, Azure, or AWS. In code they're `gateway.storage.*` and `gateway.media.*`.

- **No direct access:** the site, themes, apps, the editor, and the MCP server never reach a service directly
- **One set of checks:** the gateway's own storage code runs every operation, so the checks on who may see what, conflicts, history, and publishing work the same on every database
- **Where it's stored:** the site's storage provider decides, and the contract returns the same documents from every one. Whoever saves never knows where. See [Storage providers](storage-providers.md#storage-providers)
- **A new database:** install a storage provider app for it, and nothing else changes

| Contract | Does |
| :--- | :--- |
| Storage | Reads, saves, lists, and deletes documents, and returns only what the reader may see |
| Media | Uploads, deletes, and lists files, and gives each file's address |

Every read says who's asking: a visitor, a signed-in account, or an app. The gateway leaves out the private documents and private fields that reader may not see, so no other code has to. See [Public and private](../develop/data-model.md#public-and-private).

### Operations

The storage and media contracts have thirteen operations between them: twelve of `gateway.storage` and `upload` of `gateway.media`. Each one takes `reader`, who's asking, and returns only what that reader may see:

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `get` | An `@id`, or a `url`, old addresses in `previousUrls` included | One document, or nothing |
| `list` | A `@type`, a `filter`, a sort, and a limit, or a search's words in `query` | The fields a list shows, for each document. With `query`, the documents that match, best match first |
| `save` | Documents, like a page and its blocks, each with the `dateModified` it was opened at, for a change to a live page that should go live later, a `publishAt`, and for a [change set](../develop/data-model.md#change-sets), its `changeSet` | The saved documents, or a conflict that names the documents someone else saved in between |
| `publish` | An `@id`, or a change set's, which publishes every document in it, and for a scheduled change, the `revision` to publish | The published document and its blocks, with each media record they use that was never published, after [`gateway.deploy.update`](deploy.md#the-deploy-contract) answers. Publishing a layout or a template changes every page that uses it |
| `archive` | An `@id` | Done. Its blocks are archived with it, and the uses of it are marked. The CMS checks the links first, as [Archive and delete](../develop/data-model.md#archive-and-delete) says. Archiving an open change set discards it |
| `restore` | An archived document's `@id` | The document as it was |
| `delete` | An archived document's `@id` | Done. The document, its blocks, its revisions, and its marked uses are gone for good, and for media, the file too. A person calls it, or the CMS after `archiveKeptDays` |
| `urls` | Nothing, from a visitor or an account | The address of every page and post, drafts and archived ones included, with its old addresses, and no content. A page or post from a file at one of these addresses isn't shown |
| `history` | An `@id` | Its revisions, newest first |
| `scheduled` | Nothing, from an account | Every scheduled change of the site, the next one first, each a revision with its `id` and `publishAt` |
| `upload` | A media file | Its media record, with the file's address |
| `usage` | Nothing | The content database's size and its service's size limit, in bytes. On D1, the size is the `size_after` every query reports |
| `publishDue` | Nothing, from an account | The `@id` of every row it published: each scheduled change whose time has come, with its blocks and new media. The site's scheduled task calls it |

- **Errors:** a conflict on `save`, and the gateway's `denied` and `failed`, which any operation can return. See [A fixed shape](overview.md#a-fixed-shape)
- **Scheduled change:** `save` with a `publishAt` stores the document as a revision only, so the live page and the draft stay as they are. The site's scheduled task calls `publishDue`, which publishes each revision whose time has come, with the page's blocks as they are then, and leaves a draft saved after the revision as it is. A page that was never published uses `datePublished` instead
- **Move or cancel:** `save` with the `revision` of a scheduled change takes its time away, in the same save. With a new `publishAt` that moves the change, and without one the document is saved as the draft and nothing is published. The revision stays in the history. When the change went live in the meantime, the save returns a conflict
- **All or nothing:** `save` and `publish` write a page and its blocks together, or not at all. On D1 that's `batch()`, and elsewhere a transaction
- **Reading:** the live loader uses `get` and `list`, and fills in references. Nothing else reaches a service: no block, component, theme, or app queries the database itself
- **Filter:** `list` takes the same `filter` a [collection](../develop/content-types.md#collections-categories-and-tags) stores: rules, each a field, a comparison, and a value, matching all or any. A collection page, a dynamic block, and the MCP server all filter this way, and the storage code turns it into the query of the provider's SQL dialect
- **Every content type:** the same operations serve pages, posts, every app's content type, layouts, templates, collections, and change sets. A new content type needs no new operation
- **Limit:** the limit is part of the connection, never a row, because the host's plan is not content. On D1 it is 500 MB, the free plan's, until the site's `storage` config gives the paid plan's, so the warning comes early rather than late. A storage provider app declares its own in [`limit`](storage-providers.md#a-storage-provider)
- **Space:** when `usage` passes 80% of the limit, the editor tells the people with the `settings` permission, and offers a lower `revisionsKept` that brings the database to 50%. It saves only when one of them accepts, and nothing is deleted before that
- **Search:** `list` with a `query` returns the search results. The storage code searches with the provider's own search, like a full-text index on SQLite, which [setup](../develop/data.md#setup) creates and every save updates

A site chooses a service for its content and one for its media, each on its own:

| Content | Media |
| :--- | :--- |
| D1 | R2 |
| A SQLite file | A folder on the disk |
| Turso | S3 |
| Any storage provider app | Any media provider app |

The gateway gives each media file as an address that the browser fetches directly from storage or its CDN. Only a service without public addresses serves media through the site, inside the gateway's media contract.

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
