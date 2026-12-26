# Storage providers

A storage provider is the database or service that keeps a site's content, and you can add your own

## Storage providers

A storage provider is what the gateway's storage contract stores documents with. The contract speaks one format, documents, and each provider keeps them its own way. Two providers are part of the gateway, because the CMS needs one to work: they aren't apps and need no install. Every other provider is an app. A [media provider](media.md#media-providers) does the same for files. To add one, see [Write a provider](providers.md).

| Provider | Keeps content as | After a save | Comes from |
| :--- | :--- | :--- | :--- |
| Database | One row per document in SQLite, which is D1 on Cloudflare | The change shows in seconds, with no build, unless the host builds pages as HTML. See [Saving](../data/reading-and-saving.md#saving) | The gateway |
| GitHub | Markdown files with front matter for pages and posts, and JSON files for globals and settings, in the site's repository | The save is a commit, and the change shows when the host's build is done | The gateway |
| Another database | As the database provider, in the database the app connects | As the database provider | A storage provider app |

- **The GitHub provider translates:** it writes each page as a Markdown file and reads it back as a document, as [`morpheme import`](../develop/cli.md) and `morpheme export` do. See [Page files](#page-files). It does the same with the footer and colors files. The editor, the MCP server, and apps see documents only, never the files
- **Data files:** on GitHub, each header is `src/data/headers/<id>.json` and each menu `src/data/menus/<id>.json`, a JSON-LD `@graph` of the document, its blocks, and their images. The footer is `src/data/footer.json`, the colors are `src/data/colors.json`, the [cookie list](../data/cookie-list.md) is one file per cookie in `src/data/cookie-list/`, and the header the site uses by default is in `src/data/site.json`. A change that isn't published waits under `src/drafts/data/`, an archived header or menu stays in its file with `creativeWorkStatus` `Archived`, and the file's history in git is the document's. What a data file holds can't be scheduled
- **Apps' documents:** a document of any other type that an app [saves](../data/reading-and-saving.md#saving-from-an-app) is a file of its own, `src/data/<types>/<id>.json`, where `<types>` is the `@type` in lowercase and plural, with a hyphen between words: an `Event` is in `src/data/events/`, and a `LocalBusiness` in `src/data/local-businesses/`. It's the same `@graph`, with the blocks the document places and the media it uses, and its draft waits under `src/drafts/data/`, so a visitor sees it only once a person publishes it
- **Private data:** a `Message`, a booking, and every other private document is never saved to the repository, so a site that keeps them needs a database
- **Choosing:** the site's `src/site/config.ts` names the providers in `storage`, like `storage: { content: 'd1', fallback: 'github' }`. Morpheme has no default: the way you install a site writes the line, and the site's configuration check fails without it. `content` is `'d1'` for Cloudflare's database, `'sqlite'` for a SQLite file, `'github'`, or the name of a storage provider app, and `fallback` is `'github'` or left out. The choice is in code because the site reads it before the database exists
- **A fallback:** the GitHub provider may sit next to a database as a fallback, and no other pair is allowed. The gateway saves a document where it already lives, a new document goes to the primary, and when the primary refuses a document, like a page with a block it can't hold yet, the fallback takes it. This is Morpheme's choice, so every page stays editable on a site that has both, and the editor, the MCP server, and apps never see which provider holds a document
- **The editor sends Markdown until the 0.21 page editor works on documents:** the editor sends a page's Markdown, and the footer, the colors and the cookie list as their files, and the gateway gives each to the provider that holds it. The GitHub provider writes a page as a [page file](#page-files) and each of the others as it was sent, in one commit. In a page file, a block that has no data model form yet stays as it was sent, so a page that a database can't hold yet still saves, as a file. Apps and the MCP server send documents. A save that changes something the database holds and also a file in git, like a picture or the list of installed apps, is a save to the database and a commit until the gateways keep those files too
- **One database:** a site has one database provider, because two would split its content. The site's configuration check fails when `src/site/config.ts` names two

A storage provider app, for another database, doesn't implement the eleven operations. It gives Morpheme a connection, and the storage code runs every operation on it, so a provider can't change who sees what:

| Part | Holds |
| :--- | :--- |
| `dialect` | The SQL the database speaks. `sqlite` is the first. Another dialect is added to the storage code first |
| `run` | One statement with its arguments, and its rows back |
| `batch` | Several statements that succeed or fail together |

- **Atomic transactions are required:** `batch` must be all or nothing, so a page and its blocks save together or not at all. A provider that can't do that isn't accepted, because a half-saved page would leave a published block with no page
- **Declared, not coded:** like a [backup destination](backup.md#a-backup-destination), a provider declares its `hosts`, how the admin connects (`auth`), and a request template for `run` and `batch`. No code of the provider runs on the site, and Morpheme's own code makes each request
- **Credentials:** a token or key is a `secret` setting. It never reaches a browser, and only the storage code reads it
- **Permissions at install:** before it's installed, the editor lists the provider's hosts and what it can do, like "Reads and writes every document and file of your site at api.example-db.com". Morpheme shows the permissions and takes no responsibility for the platform behind them
- **Not encrypted:** live content is stored as it is, because the database has to filter and search it. Encryption of what's stored is the database host's, and [backups](../develop/backups.md) are encrypted by Morpheme before they leave the site
- **Naming it:** `storage: { content: 'my-provider-id' }` in `src/site/config.ts` names the app's id
- **Moving:** switching provider copies the content over with `morpheme export` and `morpheme import`, and the old database is left as it was

## Page files

On GitHub, a page or a post is one Markdown file that holds its own ID, its text, and its blocks:

```markdown
---
id: p3k9w
title: "Pricing"
---

## Plans

Pick the plan that fits.

:::block{#b4m9}
{
  "@type": "ItemList",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e2f7",
      "position": 1,
      "item": { "@type": "Thing", "name": "Basic" }
    }
  ]
}
:::

All prices include VAT.
```

- **Page:** `id` in the front matter is the page's `@id`, so the page keeps it when its file is renamed. `title` is the page's `name`
- **Without an ID:** a page file written by hand without an `id` gets one on its first save
- **Unpublished changes:** they wait in a second page file under `src/drafts/`, which has the same `id`, because it's the same page
- **Block:** a block sits where it shows, from `:::block{#b4m9}` to `:::`, with its fields as JSON between them. `b4m9` is the block's `@id`, so the JSON doesn't repeat it
- **Entries:** each entry in a block has its own `@id`, as in every [document](../data/documents-and-ids.md#ids)
- **As a document:** the page's `text` has the line [`::block{#b4m9}`](../data/page-text-and-blocks.md#page-text) in the same place, and the block is a document of its own

## A storage provider

An app with the job `storage-provider` connects the site's [storage contract](#storage-providers) to a database, like a hosted SQLite service. It runs no code on the site. It declares a connection, and Morpheme's storage code runs every operation through it.

The `storageProvider` field has five parts:

| Part | Holds |
| :--- | :--- |
| `dialect` | The SQL the database speaks, like `sqlite` |
| `hosts` | Every host the storage code may call for this app. A call to any other host is refused |
| `auth` | How the admin connects: `oauth2` or `credentials`, as for a [backup destination](backup.md#a-backup-destination) |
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
- **Credentials:** no [permission](../apps/permissions.md#permissions) returns a `secret` setting. Only the storage code reads it
- **One at a time:** a site has one content provider. Activating another doesn't move the content. See [Moving](#storage-providers)

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- The front matter name of each of a page's other fields
- How a page file holds a copy of a [template](../develop/templates.md#place-a-copy)

## Open questions

- Which page keeps the ID when the files of two pages hold the same one?
