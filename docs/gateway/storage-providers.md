# Storage providers

A storage provider is the database or service that keeps a site's content, and you choose it when you install the site

This site keeps its content in Cloudflare's database, named in `src/site/config.ts`:

```ts
storage: { content: 'd1', media: 'r2' },
```

## Storage providers

A storage provider is what the gateway's storage contract stores documents with. The contract speaks one format, documents, and each provider keeps them its own way. A [media provider](media.md#media-providers) does the same for files.

Storage providers are built into Morpheme, because the CMS needs one to work. They aren't apps, and there's nothing to install.

| Provider | Keeps content as | After a save |
| :--- | :--- | :--- |
| Database | One row per document in SQLite, which is D1 on Cloudflare | The change shows in seconds, with no build, unless the host builds pages as HTML. See [Saving](../data/reading-and-saving.md#saving) |
| GitHub | Markdown files with front matter for pages and posts, and JSON files for globals and settings, in the site's repository | The save is a commit, and the change shows when the host's build is done |

### Choose a provider

The site's `src/site/config.ts` names the providers in `storage`:

| Field | Value |
| :--- | :--- |
| `content` | `'d1'` for Cloudflare's database, `'sqlite'` for a SQLite file, or `'github'` |
| `fallback` | `'github'`, or left out |

`storage` also names the file storage, in `media`. See [Media providers](media.md#media-providers).

- **No default:** the way you install a site writes the line, and the site's configuration check fails without it
- **In code:** because the site reads it before the database exists
- **One database:** a site has one database provider, because two would split its content. The configuration check fails when the site names two

### A fallback

The GitHub provider may sit next to a database as a fallback, like `storage: { content: 'd1', fallback: 'github' }`. No other pair is allowed. Every page then stays editable on a site that has both. This is Morpheme's choice.

- **A document that exists:** is saved where it already lives
- **A new document:** goes to the primary, the provider in `content`
- **When the primary refuses a document:** the fallback takes it, like a page with a block the database can't hold yet
- **Nobody sees which:** the editor, the MCP server, and apps never see which provider holds a document

### On GitHub

- **The GitHub provider translates:** it writes each page as a Markdown file and reads it back as a document, as [`morpheme import`](../develop/cli.md) and `morpheme export` do. See [Page files](#page-files). It does the same with the footer and colors files. The editor, the MCP server, and apps see documents only, never the files
- **Private data:** a `Message`, a booking, and every other private document is never saved to the repository, so a site that keeps them needs a database

These are in data files:

| Content | File |
| :--- | :--- |
| A header | `src/data/headers/<id>.json` |
| A menu | `src/data/menus/<id>.json` |
| A promotion | `src/data/promotions/<id>.json` |
| The footer | `src/data/footer.json` |
| The colors | `src/data/colors.json` |
| The [cookie list](../data/cookie-list.md) | One file per cookie in `src/data/cookie-list/` |
| The header the site uses by default | `src/data/site.json` |
| A document of any other type that an app [saves](../data/reading-and-saving.md#saving-from-an-app) | `src/data/<types>/<id>.json` |

- **`<types>`:** the `@type` in lowercase and plural, with a hyphen between words. An `Event` is in `src/data/events/`, and a `LocalBusiness` in `src/data/local-businesses/`
- **What a header's, a menu's, or a promotion's file holds:** a JSON-LD `@graph` of the document, its blocks, and their images
- **When a promotion was published:** its file has a `publication` with a `startTime`, like `{ "@type": "PublicationEvent", "startTime": "2026-10-01T08:00:00.000Z" }`, because the one published last wins the same place on a page. See [PublicationEvent](https://schema.org/PublicationEvent)
- **What an app's document's file holds:** the same `@graph`, with the blocks the document places and the media it uses
- **Drafts:** a change that isn't published waits under `src/drafts/data/`, so a visitor sees an app's document only once a person publishes it
- **Archived:** an archived header, menu, or promotion stays in its file with `creativeWorkStatus` `Archived`
- **History:** the file's history in git is the document's
- **No schedule:** what a data file holds can't be scheduled

### What the editor sends

The editor sends Markdown until the 0.21 page editor works on documents:

- **From the editor:** a page's Markdown, and the footer, the colors, and the cookie list as their files. The gateway gives each to the provider that holds it
- **On GitHub:** the provider writes a page as a [page file](#page-files) and each of the others as it was sent, in one commit. In a page file, a block that has no data model form yet stays as it was sent, so a page that a database can't hold yet still saves, as a file
- **From apps and the MCP server:** documents
- **Two places in one save:** a save can change something the database holds and also a file in git, like a picture or the list of installed apps. It's then a save to the database and a commit, until the gateways keep those files too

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
- **Copy of a page file:** the original keeps its ID, and the copy and its blocks get new ones. The gateway does it by itself, so nobody edits an ID, and other people can publish meanwhile
- **Which one is the original:** the page that held the ID first. The gateway reads it from the files' commits, and a renamed page is still the same page. It never uses `datePublished`, because a copied file has the same one
- **When it happens:** when someone opens the editor, before a save, and each hour. The gateway writes the new IDs to the copy's file in a commit of its own, also when the page is live, because nothing a visitor reads changes
- **When the commits can't tell:** for example when both files came in one commit. The editor asks which page is the original
- **Until then:** both pages stay on the site at their own addresses. A menu item or another link by the shared ID goes to one of the two, the same one in every build
- **Copy of a block:** on another page, it works like a copy of a page. In the same file, the first block keeps the ID and the later one gets a new one
- **Block:** a block sits where it shows, from `:::block{#b4m9}` to `:::`, with its fields as JSON between them. `b4m9` is the block's `@id`, so the JSON doesn't repeat it
- **Entries:** each entry in a block has its own `@id`, as in every [document](../data/documents-and-ids.md#ids)
- **As a document:** the page's `text` has the line [`::block{#b4m9}`](../data/page-text-and-blocks.md#page-text) in the same place, and the block is a document of its own

## How a database connects

A database doesn't implement the twelve operations of the contract. It gives Morpheme a connection, and the same storage code runs every operation on it, so no database can change who sees what:

| Part | Holds |
| :--- | :--- |
| `dialect` | The SQL the database speaks. `sqlite` is the first. Another dialect is added to the storage code first |
| `run` | One statement with its arguments, and its rows back |
| `batch` | Several statements that succeed or fail together |

- **Atomic transactions are required:** `batch` must be all or nothing, so a page and its blocks save together or not at all. A half-saved page would leave a published block with no page
- **Keys:** a key or an address the database needs is one of the host's secrets or bindings, never in the code. Only the storage code reads it, and it never reaches a browser, an app, or the log. See [Choose the services](../data/overview.md#choose-the-services)
- **Not encrypted:** live content is stored as it is, because the database has to filter and search it. Encrypting what's stored is up to the database's host. Morpheme encrypts [backups](../develop/backups.md) before they leave the site

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- The front matter name of each of a page's other fields
- How a page file holds a copy of a [template](../develop/templates.md#place-a-copy)
- How a site moves to another database or file storage later.
- How a site names Turso in `storage`.
- SQL dialects other than `sqlite`.

## Open questions

None.
