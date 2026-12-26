# Documents and IDs

Each page, post, block, and setting is one document with an ID that never changes

## IDs

Everything in the database has an `@id`. The editor assigns it on creation, and it never changes. These have one:

- each page, post, block, global, and media file
- each entry inside a block
- each item in a list inside them, like an action in `potentialAction`, a choice in `valueOptions`, an answer or extra field in `additionalProperty`, and an old address in `previousUrls`

| Field | Holds | Changes |
| :--- | :--- | :--- |
| `@id` | A short ID from the editor, like `p8x2k` | Never |
| `url` | The address, like `/blog/vegan-lasagne/` | When the writer renames the page |

- **References:** they point to the `@id`, so renaming or moving a page never breaks them
- **An installed app:** its install record is a `SoftwareApplication` row. The database assigns its `@id` when the app is installed or saved, and the `@id` never changes, even when the app is updated or restored from a backup. `identifier` holds the Appstore's permanent id. An app written for one site has none. See [Apps](../apps/overview.md)
- **Entries:** an entry keeps its `@id` when it moves, when it changes type, and when its block changes component. So when two writers change the same block, each change finds the right entry, and [history](status-and-history.md#drafts-and-history) shows what changed in each one
- **Published:** in the JSON-LD, each `@id` becomes the page's full address, so search engines never see the short ID

### Old addresses

When a `url` changes, the page keeps the old address in `previousUrls`, and the old address redirects to the new one. Each old address has its own `@id`, like an entry, so you can remove one or move it to another page:

```json
"previousUrls": [
  { "@id": "r7k2", "url": "/old-pricing/" },
  { "@id": "r8m4", "url": "/plans/" }
]
```

- **Always the final address:** a redirect goes straight to the page's current `url`, with one 301, never through another redirect. When a page moves twice, both old addresses point to where it is now
- **A new page wins:** when a new page takes an old address, that address shows the new page. The old page drops it from `previousUrls`
- **Deleting a page:** removes its redirects too, because they're part of its document

## Values

- **Plain values:** a name is a string, a date is an ISO 8601 date, and a price is a number
- **Addresses:** a path, like `/pricing/`
- **References:** an object with only the `@id` of what it points to, like `"author": { "@id": "u5n2" }` for a person or `"image": { "@id": "m3q7z" }` for an image
- **Status:** `creativeWorkStatus` is `Draft`, `Published`, or `Archived`

## Rows

Each page, post, block, global, and media record is one row in the site's database. `data` holds the whole document as JSON, so a new field needs no change to the table. The other columns hold what the site looks up, sorts, and filters by:

| Column | Holds |
| :--- | :--- |
| `id` | The `@id`, which never changes. The primary key |
| `type` | The `@type`, like `WebPage`, `BlogPosting`, or `ItemList` |
| `url` | The address of a page, post, item with a page, or collection page. Unique, and empty for every other row |
| `status` | `Draft`, `Published`, or `Archived`, from `creativeWorkStatus` |
| `date_published` | `datePublished`, for sorting and scheduling |
| `date_modified` | `dateModified` |
| `data` | The latest saved version of the whole document, as JSON, like every example on morpheme.dev. The editor shows this version |
| `published` | The version that's live on the site, as JSON. Empty until the first publish |

- **Rows without a `url`:** blocks, globals, settings, people, and messages. You reach a block through its page's address and its `@id`, like `/menu/#b4m9`. A block's own `url` field, like a list's page with all its items, stays in `data`
- **Lists and references:** the site reads them from these rows with SQL. A list reads only the fields it shows, like `json_extract(data, '$.name')`, and filters by the columns, so there's no separate index to keep in step
- **Indexes:** on `type`, `status`, `date_published`, and `url`, the columns that lists, scheduling, and redirects filter by
- **Fields inside the JSON:** a field like a tag gets its own index only when a site's lists are measured as slow
- **Drafts:** a page that was never published has the `status` `Draft` and an empty `published`, so no visitor sees it. When you edit a live page, the draft changes in `data`, and the live version stays in `published`
- **Scheduled:** a public read, one that gets only what a visitor may see, asks for a `date_published` up to now. A task on the site runs every few minutes, and hands the pages whose time has just come to [`gateway.deploy.update`](../gateway/deploy.md#the-deploy-contract)

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
