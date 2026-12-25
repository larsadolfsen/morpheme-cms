# Documents and IDs

Each page, post, block, and setting is one document with an ID that never changes

## IDs

Everything in the database has an `@id`: each page, post, block, global, and media file, each entry inside a block, and each item in a list inside them, like an action in `potentialAction`, a choice in `valueOptions`, an answer or extra field in `additionalProperty`, and an old address in `previousUrls`. The editor assigns it on creation, and it never changes.

| Field | Holds | Changes |
| :--- | :--- | :--- |
| `@id` | A short ID from the editor, like `p8x2k` | Never |
| `url` | The address, like `/blog/vegan-lasagne/` | When the writer renames the page |

- **References:** they point to the `@id`, so renaming or moving a page never breaks them
- **An installed app:** its install record is a `SoftwareApplication` row, and the database assigns its `@id` when the app is installed or saved. The `@id` never changes, even when the app is updated or restored from a backup. `identifier` holds the Appstore's permanent id, and an app written for one site has none. See [Apps](../apps/overview.md)
- **Entries:** an entry keeps its `@id` when it moves, changes type, or its block changes component. Two writers' changes to the same block find the right entry by it, and [history](status-and-history.md#drafts-and-history) shows what changed in each one
- **Published:** the JSON-LD turns each `@id` into the page's full address, so search engines never see the short ID
- **Old addresses:** when a `url` changes, the page keeps the old address in `previousUrls`, and the old address redirects to the new one. Each old address has its own `@id`, like an entry, so you can remove it or hand it to another page on its own:

```json
"previousUrls": [
  { "@id": "r7k2", "url": "/old-pricing/" },
  { "@id": "r8m4", "url": "/plans/" }
]
```

- **Always the final address:** a redirect goes straight to the page's current `url`, with one 301, never through another redirect. When a page moves twice, both old addresses point to where it is now
- **A new page wins:** when a new page takes an old address, that address shows the new page, and the old page drops it from `previousUrls`
- **Deleting a page** removes its redirects too, because they're part of its document

## Values

- **Plain values:** a name is a string, a date is an ISO 8601 date, and a price is a number
- **Addresses:** a path, like `/pricing/`
- **References:** an object with only the `@id` of what it points to, like `"author": { "@id": "u5n2" }` for a person or `"image": { "@id": "m3q7z" }` for an image
- **Status:** `creativeWorkStatus` is `Draft`, `Published`, or `Archived`

## Rows

Each page, post, block, global, and media record is one row in the site's database. A few columns hold what the site looks up, sorts, and filters by, and `data` holds the whole document as JSON, so a new field needs no change to the table:

| Column | Holds |
| :--- | :--- |
| `id` | The `@id`, which never changes. The primary key |
| `type` | The `@type`, like `WebPage`, `BlogPosting`, or `ItemList` |
| `url` | The address of a page, post, item with a page, or collection page, and unique. Empty for every other row: blocks, globals, settings, people, and messages. A block is reached through its page's address and its `@id`, like `/menu/#b4m9`. A block's own `url` field, like a list's page with all its items, stays in `data` |
| `status` | `Draft`, `Published`, or `Archived`, from `creativeWorkStatus` |
| `date_published` | `datePublished`, for sorting and scheduling |
| `date_modified` | `dateModified` |
| `data` | The whole document as JSON, as every example on morpheme.dev shows it. The latest saved version, which the editor shows |
| `published` | The version that's live on the site, as JSON. Empty until the first publish |

Lists and references read these rows with SQL. A list reads only the fields it shows, like `json_extract(data, '$.name')`, and filters by the columns, so there's no separate index to keep in step.

- **Indexes:** on `type`, `status`, `date_published`, and `url`, the columns that lists, scheduling, and redirects filter by
- **Fields inside the JSON:** a field like a tag gets an index of its own only when a site's lists are measured as slow
- **Drafts:** a page that was never published has `status` `Draft` and an empty `published`, so no visitor sees it. While you edit a live page, the draft changes in `data`, and the live version stays in `published`
- **Scheduled:** a public read asks for `date_published` up to now. A task on the site runs every few minutes and hands the pages whose time has just come to [`gateway.deploy.update`](../gateway/deploy.md#the-deploy-contract)

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
