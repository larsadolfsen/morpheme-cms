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
| Pages, posts, blocks, globals, and media records, with the database provider | One SQLite database per site, one row per document | A post, with its fields as in the [data model](overview.md) |
| The same documents, with the GitHub provider | Files in the site's repository | `about.md` |
| Images and videos | The host's file storage | `lasagne.jpg` |
| What visitors create, like the cookie banner's consent log | A database | A visitor's consent |

- **SQLite database:** D1 on Cloudflare, a `.sqlite` file on a server or a developer's computer, and Turso on AWS, Azure, and Firebase. Turso is reached with `fetch` alone, so it works from any host, and its databases run in AWS regions
- **Images and videos:** never in the database. Their media record holds the address, size, and alt text
- **Code and content apart:** the site's code, like its apps, theme, and `src/site/config.ts`, lives in the site's git repository, and every change reaches the site through the [deploy contract](../gateway/deploy.md#the-deploy-contract). With the database provider content never goes into git: it holds private data and changes all day. With the GitHub provider the content files are in the repository, because that is where the site chose to save them. See [Storage providers](../gateway/storage-providers.md#storage-providers)
- **Backups:** the site's [backup contract](../develop/backups.md) makes and restores restore points, from its service's own backups and from encrypted exports of [`morpheme export`](../develop/cli.md), whose files `morpheme import` reads back. Per-document [history](status-and-history.md#drafts-and-history) is separate

D1's limits, from Cloudflare's [limits](https://developers.cloudflare.com/d1/platform/limits/) and [pricing](https://developers.cloudflare.com/d1/platform/pricing/) pages:

| Limit | Free | Workers Paid |
| :--- | :--- | :--- |
| One database | 500 MB | 10 GB |
| Rows read | 5 million a day | 25 billion a month included |
| Rows written | 100,000 a day | 50 million a month included |
| Queries per request | 50 | 1,000 |
| Restore to an earlier point | 7 days back | 30 days back |

## Rows

Each page, post, block, global, and media record is one row in the database, with the document as JSON in its `data` column. See [Rows](documents-and-ids.md#rows) for the columns.

## Setup

- **Choosing services:** the site's `src/site/config.ts` names the apps that fill in the gateway's contracts: its content service and its media service, like `storage: { content: 'd1', media: 'r2' }`, its host for code changes, like `deploy: { provider: 'cloudflare', pages: 'cached' }`, and the host's backup source, like `backup: 'd1-time-travel'`. See [The deploy contract](../gateway/deploy.md#the-deploy-contract). The choice is in the site's code, because the site reads it before the database exists. Keys and addresses are the host's secrets and bindings, never in the code
- **Tables:** the site's Worker creates the database's tables, `rows` and `revisions`, and the rows with fixed `@id`s, like `site` and `footer`, because the first deploy creates the database and nothing can set it up before. Its scheduled task does it, and so does a save, never a visitor's request. Until then a page from the database isn't found. It only creates what's missing and never overwrites a row. For a SQLite file, `morpheme setup` does the same. It records the data model's version in `schemaVersion` on the `site` row, like `"1"`, so running it again on a newer Morpheme updates the tables and changes nothing that's already up to date
- **Changes to the data model:** setup adds the tables a newer Morpheme needs, and `morpheme migrate` rewrites the documents that use an older form of a block
- **On your computer:** `morpheme dev` runs the site with a SQLite file, `.morpheme/site.sqlite`, and a media folder, `.morpheme/media/`, so you need no account at a host

## Images

Images are resized by the media provider's `transform`, or, without one, when you upload them, because Astro can't resize them while it renders a page. The site works out the sizes each image needs from the block's `columnSpan` and `breakpoints`. See [Every image is an ImageObject](../develop/media.md#every-image-is-an-imageobject).

## JSON-LD

The site writes one schema.org JSON-LD graph per page from the stored data: the `WebSite`, the organization, the page with its own type, and its `BreadcrumbList`. Each `@id` becomes a full address, and each reference becomes the full object. Morpheme's own fields are left out. See [Published data](schema-org-differences.md#published-data). A page with `noindex` gets no JSON-LD.

## Read more

- [Documents and IDs](documents-and-ids.md): each page, post, block, and setting is one document with an ID that never changes
- [Page text and blocks](page-text-and-blocks.md): a page is Markdown text, and each block has its own line in it
- [Entries and item types](entries-and-item-types.md): most blocks are a list of entries, and each entry's `item` has a schema.org type
- [Reading and saving](reading-and-saving.md): your site and your app read and save content through the gateway's storage contract
- [Status and history](status-and-history.md): every document is a draft, published, or archived, and keeps its earlier versions
- [Archive and delete](archive-and-delete.md): what you delete is archived first, so you can bring it back for 30 days
- [Public and private](public-and-private.md): a visitor sees only published documents, and some types and fields are always private
- [Pages and posts](pages-and-posts.md): a page is a `WebPage` and a post is a `BlogPosting`, and their fields use schema.org's names
- [Globals](globals.md): what every page shares, like the header, the footer, and the site's settings
- [People and roles](people-and-roles.md): each person who works on the site is a `Person`, and a role says what they may do
- [Cookie list](cookie-list.md): the site keeps one list of the cookies it uses, for the cookie banner and the cookie page
- [Automations](automations.md): an automation, like an AI that writes posts, has an account and a token of its own
- [Prices, ratings, and event times](prices-ratings-and-event-times.md): how a price, a rating, and the time of an event are stored and shown
- [Differences from schema.org](schema-org-differences.md): the fields Morpheme adds to schema.org, and what the site leaves out when it publishes
- [Blocks](../develop/blocks.md), for how a block shows its entries
- [Live content collections](https://docs.astro.build/en/guides/content-collections/) in Astro's docs, for `getLiveCollection()`, `getLiveEntry()`, and live loaders
- [D1](https://developers.cloudflare.com/d1/) in Cloudflare's docs, for the SQLite database on Cloudflare
- [Purge cache](https://developers.cloudflare.com/workers/cache/purge/) in Cloudflare's docs, for a Worker's purge by tag and its limits
- [schema.org](https://schema.org), for every field and type name
- [Media](../develop/media.md), for images, videos, and their media records
- [Layout](../foundations/layout/layout-overview/overview.md), for the grid, breakpoints, and how a page's parts are placed
- [Templates](../develop/templates.md), for blocks you save once and reuse
- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org
- [Style guide](https://m3.material.io/foundations/content-design/style-guide) in Material 3, the writing style of this page
- [Languages](../develop/languages.md), for a page in several languages
- [Build with AI](../get-started/build-with-ai.md#automations), for how an automation uses its token
- [WebPage](https://schema.org/WebPage), [BlogPosting](https://schema.org/BlogPosting), [Product](https://schema.org/Product), and [Thing](https://schema.org/Thing) on schema.org

## What's missing

- Apps saving a page or a post that is kept in a file: a page file keeps no `@id`.
- Whether a request made after a publish fills the edge cache on every host.
- A test of a busy site on D1's free plan: how many rows a page view reads, whether the free limits hold, and how fast history grows, which checks the default of 50 for `revisionsKept`.
- A check of the default of 50 for `revisionsKept`, by the test of a busy site in [Data](#whats-missing).
- Later: a content type's [extra fields and subtypes](../apps/content-types.md#types-come-from-the-catalog). Products use Shopify's open Standard Product Taxonomy for their categories and each category's properties.

## Open questions

- How long before a deletion the editor warns, and who is told when nobody with the `delete` permission signs in.
