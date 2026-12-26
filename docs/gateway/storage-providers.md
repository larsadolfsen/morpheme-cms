# Storage providers

A storage provider is the database or service that keeps a site's content, and you choose it when you install the site

## Storage providers

A storage provider is what the gateway's storage contract stores documents with. The contract speaks one format, documents, and each provider keeps them its own way. Storage providers are built into Morpheme, because the CMS needs one to work: they aren't apps, and there's nothing to install. A [media provider](media.md#media-providers) does the same for files.

| Provider | Keeps content as | After a save |
| :--- | :--- | :--- |
| Database | One row per document in SQLite, which is D1 on Cloudflare | The change shows in seconds, with no build, unless the host builds pages as HTML. See [Saving](../data/reading-and-saving.md#saving) |
| GitHub | Markdown files with front matter for pages and posts, and JSON files for globals and settings, in the site's repository | The save is a commit, and the change shows when the host's build is done |

- **The GitHub provider translates:** it writes each page as a Markdown file and reads it back as a document, as [`morpheme import`](../develop/cli.md) and `morpheme export` do. It does the same with the footer and colors files. The editor, the MCP server, and apps see documents only, never the files
- **Data files:** on GitHub, each header is `src/data/headers/<id>.json` and each menu `src/data/menus/<id>.json`, a JSON-LD `@graph` of the document, its blocks, and their images. The footer is `src/data/footer.json`, the colors are `src/data/colors.json`, the [cookie list](../data/cookie-list.md) is one file per cookie in `src/data/cookie-list/`, and the header the site uses by default is in `src/data/site.json`. A change that isn't published waits under `src/drafts/data/`, an archived header or menu stays in its file with `creativeWorkStatus` `Archived`, and the file's history in git is the document's. What a data file holds can't be scheduled
- **Apps' documents:** a document of any other type that an app [saves](../data/reading-and-saving.md#saving-from-an-app) is a file of its own, `src/data/<types>/<id>.json`, where `<types>` is the `@type` in lowercase and plural, with a hyphen between words: an `Event` is in `src/data/events/`, and a `LocalBusiness` in `src/data/local-businesses/`. It's the same `@graph`, with the blocks the document places and the media it uses, and its draft waits under `src/drafts/data/`, so a visitor sees it only once a person publishes it
- **Private data:** a `Message`, a booking, and every other private document is never saved to the repository, so a site that keeps them needs a database
- **Choosing:** the site's `src/site/config.ts` names the providers in `storage`, like `storage: { content: 'd1', fallback: 'github' }`. Morpheme has no default: the way you install a site writes the line, and the site's configuration check fails without it. `content` is `'d1'` for Cloudflare's database, `'sqlite'` for a SQLite file, or `'github'`, and `fallback` is `'github'` or left out. The choice is in code because the site reads it before the database exists
- **A fallback:** the GitHub provider may sit next to a database as a fallback, and no other pair is allowed. The gateway saves a document where it already lives, a new document goes to the primary, and when the primary refuses a document, like a page with a block it can't hold yet, the fallback takes it. This is Morpheme's choice, so every page stays editable on a site that has both, and the editor, the MCP server, and apps never see which provider holds a document
- **The editor sends Markdown until the 0.21 page editor works on documents:** the editor sends a page's Markdown, and the footer, the colors and the cookie list as their files, and the gateway gives each to the provider that holds it. The GitHub provider writes each as it was sent, in one commit, so a page that a database can't hold yet still saves, as a file. Apps and the MCP server send documents. A save that changes something the database holds and also a file in git, like a picture or the list of installed apps, is a save to the database and a commit until the gateways keep those files too
- **One database:** a site has one database provider, because two would split its content. The site's configuration check fails when `src/site/config.ts` names two

## How a database connects

A database doesn't implement the eleven operations of the contract. It gives Morpheme a connection, and the same storage code runs every operation on it, so no database can change who sees what:

| Part | Holds |
| :--- | :--- |
| `dialect` | The SQL the database speaks. `sqlite` is the first. Another dialect is added to the storage code first |
| `run` | One statement with its arguments, and its rows back |
| `batch` | Several statements that succeed or fail together |

- **Atomic transactions are required:** `batch` must be all or nothing, so a page and its blocks save together or not at all. A half-saved page would leave a published block with no page
- **Keys:** a key or an address the database needs is one of the host's secrets or bindings, never in the code. It never reaches a browser, an app, or the log, and only the storage code reads it. See [Choose the services](../data/overview.md#choose-the-services)
- **Not encrypted:** live content is stored as it is, because the database has to filter and search it. Encryption of what's stored is the database host's, and [backups](../develop/backups.md) are encrypted by Morpheme before they leave the site

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- How a site moves to another database or file storage later.
- How a site names Turso in `storage`.
- SQL dialects other than `sqlite`.

## Open questions

None.
