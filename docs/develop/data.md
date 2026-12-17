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
| Pages, posts, blocks, globals, and media records | One SQLite database per site, one row per document | A post, with its fields as in the [data model](data-model.md) |
| Images and videos | The host's file storage | `lasagne.jpg` |
| What visitors create, like the cookie banner's consent log | A database | A visitor's consent |

- **SQLite database:** D1 on Cloudflare, a `.sqlite` file on a server or a developer's computer, and Turso on AWS, Azure, and Firebase. Turso is reached with `fetch` alone, so it works from any host, and its databases run in AWS regions
- **Images and videos:** never in the database. Their media record holds the address, size, and alt text
- **Code and content apart:** the site's code, like its apps, theme, and `src/site/config.ts`, lives in the site's git repository, and every change reaches the site through the [deploy contract](apps.md#the-deploy-contract). Content never goes into git: it holds private data and changes all day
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
- **A new database:** install a storage provider app for it, and nothing else changes. See [Storage providers](#storage-providers)

| Contract | Does |
| :--- | :--- |
| Storage | Reads, saves, lists, and deletes documents, and returns only what the reader may see |
| Media | Uploads, deletes, and lists files, and gives each file's address |

Every read says who's asking: a visitor, a signed-in account, or an app. The gateway leaves out the private documents and private fields that reader may not see, so no other code has to. See [Public and private](data-model.md#public-and-private).

### Operations

The storage and media contracts have ten operations between them: nine of `gateway.storage` and `upload` of `gateway.media`. Each one takes `reader`, who's asking, and returns only what that reader may see:

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `get` | An `@id`, or a `url`, old addresses in `previousUrls` included | One document, or nothing |
| `list` | A `@type`, a `filter`, a sort, and a limit, or a search's words in `query` | The fields a list shows, for each document. With `query`, the documents that match, best match first |
| `save` | Documents, like a page and its blocks, each with the `dateModified` it was opened at | The saved documents, or a conflict that names the documents someone else saved in between |
| `publish` | An `@id` | The published document and its blocks, once the cache is cleared. Publishing a template changes every page that uses it |
| `archive` | An `@id` | Done. Its blocks are archived with it |
| `restore` | An archived document's `@id` | The document as it was |
| `delete` | An archived document's `@id` | Done. The document, its blocks, and its revisions are gone for good, and for media, the file too |
| `history` | An `@id` | Its revisions, newest first |
| `upload` | A media file | Its media record, with the file's address |
| `usage` | Nothing | The content database's size and its service's size limit, in bytes. On D1, the size is the `size_after` every query reports |

- **Errors:** a conflict on `save`, and the gateway's `denied` and `failed`, which any operation can return. See [A fixed shape](gateway.md#a-fixed-shape)
- **Shape:** every call returns `{ ok: true }` with the result named after what it is, `document`, `documents`, `revisions`, or `size` and `limit` for `usage`. A failed call returns `{ ok: false, error: { code, message } }`, and a `conflict` also names the `documents` someone else saved. The `message` is the gateway's own and never a database's
- **Who asks:** the gateway knows the caller, never the call. The site's own code names the reader, a visitor by default, and only a signed-in account may `save`, `publish`, `archive`, `restore`, `delete`, or read `history` and `usage`. An app reads as a visitor does, so it gets published, public documents, plus the drafts of the types its `writes` lists, and it saves only those. See [Saving documents](apps.md#saving-documents). An app can't read `usage`, and is limited to 600 calls a minute
- **All or nothing:** `save` and `publish` write a page and its blocks together, or not at all. On D1 that's `batch()`, and elsewhere a transaction
- **Reading:** the live loader uses `get` and `list`, and fills in references. Nothing else reaches a service: no block, component, theme, or app queries the database itself
- **Filter:** `list` takes the same `filter` a [collection](content-types.md#collections-categories-and-tags) stores: rules, each a field, a comparison, and a value, matching all or any. A collection page, a dynamic list, and the MCP server all filter this way, and the storage code turns it into the query of the provider's SQL dialect
- **Every content type:** the same operations serve pages, posts, every app's content type, templates, collections, and saved blocks. A new content type needs no new operation
- **Space:** when `usage` passes 80% of the limit, the editor tells the people with the `settings` permission, and offers a lower `revisionsKept` that brings the database to 50%. It saves only when one of them accepts, and nothing is deleted before that
- **Search:** `list` with a `query` returns the search results. The storage code searches with the provider's own search, like a full-text index on SQLite, which `morpheme setup` creates and every save updates

A site chooses a service for its content and one for its media, each on its own:

| Content | Media |
| :--- | :--- |
| D1 | R2 |
| A SQLite file | A folder on the disk |
| Turso | S3 |
| Any storage provider app | Any media provider app |

The gateway gives each media file as an address that the browser fetches directly from storage or its CDN. Only a service without public addresses serves media through the site, inside the gateway's media contract.

### Storage providers

A storage provider is an app that connects Morpheme to a database for content. A [media provider](#media-providers) does the same for files. Any app may do it, from any publisher, like an app for D1, for a SQLite file, or for Turso. Morpheme keeps no code for any of them.

The provider doesn't implement the ten operations. It gives Morpheme a connection, and the storage code runs every operation on it, so a provider can't change who sees what:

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
- **Choosing:** `storage: { content: 'my-provider-id' }` in `src/site/config.ts` names the app's id
- **Moving:** switching provider copies the content over with `morpheme export` and `morpheme import`, and the old database is left as it was

### Media providers

A media provider is an app that connects Morpheme's media contract to a place for files, like Dropbox, a bucket, or an image service. An app for R2, a folder on the disk, or S3 is one. It's declared like a [storage provider](#storage-providers) and runs no code on the site: the gateway makes each request.

| Operation | The provider's template | Does |
| :--- | :--- | :--- |
| `put` | `put` | Saves a file under a path |
| `delete` | `delete` | Removes the file at a path |
| `list` | `list` | Lists the files under a path, with their sizes |
| `address` | `address` | The address the browser fetches a file from, like a CDN's, for a path. Without one, the site serves the file |
| `transform` | `transform` | Optional. An address for the file at a width and a format |

- **Transform:** a template that may use `{path}`, `{width}`, `{height}`, `{format}`, `{quality}`, and `{fit}`, like `https://cdn.example.com/{path}?w={width}&f={format}`. With one, the site asks for the sizes a block needs, from its `columnSpan` and `breakpoints`, in `avif` or `webp`, and writes them as `srcset`. Nothing is stored for them
- **Without a transform:** Morpheme makes the smaller sizes itself when a file is uploaded, as WebP at the widths the layouts use, and saves them next to the original with `put`. The browser never has to downsize a file for the provider
- **Originals stay:** the file a person uploaded is never changed. A transform reads it, and a copy is always a copy
- **Declared in `app.json`:** the app has `"job": "media-provider"` and a `mediaProvider` with four parts, and no code of its own. An app that has a `worker.js`, an `index.ts`, or an `editor.ts` isn't accepted

| Part | Holds |
| :--- | :--- |
| `hosts` | Every host the gateway may call for this app. A call to any other host returns `denied` |
| `auth` | `{ "type": "credentials" }`: the admin enters a token in a secret setting named `token`. OAuth isn't built yet |
| `requests` | A template for each of `put`, `delete`, and `list`, with a `method`, a `url`, and optional `headers` and `body` |
| `address`, `transform` | Optional address templates, as in the table above |

- **Placeholders:** a `url` may use only `{path}`, the file's path, and never one in the host. A header may use `{token}` and `{contentType}`. A `body` may use `{path}`, and never `{token}`, because a credential goes in a header. `put` has no `body`: its body is the file. `list` also says where the answer holds the files: `entries`, the path to the list, and `path` and `size`, the paths inside each entry
- **Paths:** a file's path is relative, has letters, digits, `.`, `_`, and `-` between slashes, and has no `..`, so a path can't change the host or leave the folder
- **Limits:** a file is at most 25 MiB and a call takes at most 30 seconds. A redirect fails, and the gateway makes at most 600 calls a minute to the provider
- **Who may call:** the site's own code. An app can't use `gateway.media` yet, because no permission for it exists

A provider for a service with a flat file API, in `src/apps/example-files/app.json`:

```json
{
  "role": "connector",
  "job": "media-provider",
  "settings": { "fields": [{ "name": "token", "type": "text", "secret": true }], "values": {} },
  "mediaProvider": {
    "hosts": ["api.example-files.com", "cdn.example-files.com"],
    "auth": { "type": "credentials" },
    "requests": {
      "put": {
        "method": "PUT",
        "url": "https://api.example-files.com/v1/files/{path}",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "{contentType}" }
      },
      "delete": {
        "method": "DELETE",
        "url": "https://api.example-files.com/v1/files/{path}",
        "headers": { "Authorization": "Bearer {token}" }
      },
      "list": {
        "method": "GET",
        "url": "https://api.example-files.com/v1/files?prefix={path}",
        "headers": { "Authorization": "Bearer {token}" },
        "entries": "files",
        "path": "name",
        "size": "size"
      }
    },
    "address": "https://cdn.example-files.com/{path}",
    "transform": "https://cdn.example-files.com/{path}?w={width}&f={format}"
  }
}
```

- **Permissions at install:** the editor lists the provider's hosts and says it reads and writes all of the site's files, public and private. Morpheme shows the permissions and takes no responsibility for the platform
- **Private files:** a provider with no way to keep a file private isn't offered for a site's private media, and the site serves those itself
- **Credentials:** secret settings, as for a storage provider

## Setup

- **Choosing services:** the site's `src/site/config.ts` names the apps that fill in the gateway's contracts: its content service and its media service, like `storage: { content: 'd1', media: 'r2' }`, its host for code changes, like `deploy: 'cloudflare'`, and the host's backup source, like `backup: 'd1-time-travel'`. See [The deploy contract](apps.md#the-deploy-contract). The choice is in the site's code, because the site reads it before the database exists. Keys and addresses are the host's secrets and bindings, never in the code
- **Tables:** `morpheme setup` creates the database's tables, `rows` and `revisions`, and the rows with fixed `@id`s, like `site` and `header`. It records the data model's version in `schemaVersion` on the `site` row, like `"1"`, so running it again on a newer Morpheme updates the tables and changes nothing that's already up to date
- **Changes to the data model:** `morpheme setup` changes the tables, and `morpheme migrate` rewrites the documents that use an older form of a block. Both run before the new version of the site goes live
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

Every page is rendered on demand and cached at the edge. Saving a page clears only that page from the cache, so a change shows within seconds.

## Saving

The editor, the MCP server, and apps save through the gateway's storage contract. Astro only reads, so saving is the gateway's own operation. A save does three things, in order:

1. Checks that the document hasn't changed since the writer opened it. Every save names the `dateModified` it started from, and when someone else saved in between, the gateway's storage contract refuses the save and nothing is lost
2. Writes the document's `data`, and the rows of the blocks it places, with a revision of each row that changed, in one transaction
3. Leaves the live version in `published` alone, so the site doesn't change

Publishing copies `data` into `published` in one transaction and clears the changed pages from the cache. See [Drafts and history](data-model.md#drafts-and-history).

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
- [schema.org](https://schema.org), for every field and type name

## What's missing

- A test of a busy site on D1's free plan: how many rows a page view reads, whether the free limits hold, and how fast history grows, which checks the default of 50 for `revisionsKept`.

## Open questions

None.
