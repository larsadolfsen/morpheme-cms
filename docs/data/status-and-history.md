# Status and history

Every document is a draft, published, or archived, and keeps its earlier versions

## Status

A page is **Draft**, **Published**, **Changed** or **Archived**. **Changed** means the page is live and has a draft with changes that aren't live yet.

- **One draft:** a page has at most one draft
- **Schedule:** set a time to publish the page, a time to unpublish it, or both. You can move or cancel each one
- **At the publish time:** the site publishes the latest saved draft, including edits you made after you scheduled it

| State | Stored as |
| :--- | :--- |
| Draft | `creativeWorkStatus: Draft`, and the row's `published` column is empty. Not on the site |
| Published | `creativeWorkStatus: Published`, with the live version in `published` |
| Changed | `creativeWorkStatus: Published`, with a `data` that differs from `published` |
| Unlisted | Published, with `unlisted: true`. Open at its address, but left out of lists, the sitemap, and the blog |
| Archived | `creativeWorkStatus: Archived`. Off the site and out of every list. Its address answers 410 Gone |

## Drafts and history

A row keeps two versions, so you can edit a live page without changing the site:

- **Save:** writes `data` only. The site keeps showing `published`
- **Publish:** copies `data` into `published`. In the same transaction, it publishes the page's blocks, and the media records it uses that were never published. [`gateway.deploy.update`](../gateway/deploy.md#the-deploy-contract) then makes the change show

### Revisions

Every save also adds a row to the `revisions` table. Each one is a revision, a copy of the document as it was saved. To restore a revision, save it again.

| Column | Holds |
| :--- | :--- |
| `id` | The revision's own ID |
| `row_id` | The document's `@id` |
| `saved_at` | When it was saved |
| `saved_by` | Who saved it. An app is `app:` and its id |
| `data` | The whole document |

- **Newest first:** an index on `row_id` and `saved_at` lists a document's history, newest first
- **Only changed rows:** a save adds a revision only for the rows that changed. Blocks are rows of their own, so fixing one card stores that block, not the whole page
- **Everything with a row:** pages, posts, blocks, globals, layouts, and the site's settings in the `site` row each keep history, because each is a row. In the editor, every one of them has a **History** action
- **Not files:** an image or video file has no earlier versions. A file is never overwritten: replacing an image uploads a new file and makes a new media record, so the old file stays until its record is deleted for good
- **No slower pages:** `revisions` is a table in the same database. The site never reads it, so it doesn't slow pages down. A save and its revision are written together
- **Not a backup:** history lives in the same database, so a lost database takes it along. See [Backups](../develop/backups.md)

### How many are kept

The site setting `revisionsKept`, on the [`WebSite`](globals.md#the-site-and-the-business), says how many revisions of each document are kept. A save deletes older ones, so the people with the `settings` permission decide how much space history takes.

- **Default:** 50 revisions of each document, which is Morpheme's choice. A block is a row of its own, so a revision stores one block, not a page, and 50 of them stay small. A site that edits one document very often can lower it
- **Apps and people:** the revisions apps saved and those people saved are counted apart. So an app's saves never push out a person's, and a document can hold up to twice the number
- **When space runs low:** when the database passes 80% of its size limit, the editor offers a lower `revisionsKept` that brings it to 50%. See [Space](../gateway/storage.md#space)

### Publish history

Every time you publish or unpublish a page, a post, an item with a page, or a promotion, a row in the `publications` table says when it happened and who did it. For example, you can see that a page was first published on 3 March, taken down in June, and published again in August.

| Column | Holds |
| :--- | :--- |
| `id` | The entry's own ID |
| `row_id` | The document's `@id` |
| `operation` | `publish` or `unpublish` |
| `start_time` | When it happened |
| `agent` | Who did it. For a [schedule](#schedule), the person who set the time |

- **Never cut short:** `revisionsKept` doesn't limit it. The entries stay until the document is deleted for good. An export doesn't hold them
- **Dates only:** an entry holds no copy of the document. The [revisions](#revisions) hold the versions
- **Change sets:** publishing a change set adds an entry for each page in it
- **Blocks and media:** have no entries of their own, because they go live with their page
- **Archiving and restoring:** aren't in it
- **First published:** a page you unpublish and publish again keeps the date it was first published, unless it has a `datePublished` of its own
- **A page kept as a file on GitHub:** its commits are its history

### Redirect

When you unpublish a page, you can choose a live page to send its visitors to. For example, a summer offer that is over sends them to your prices.

- **What it does:** the page's address, and its [old addresses](documents-and-ids.md#old-addresses), redirect to the page you choose. That page has to be live when you choose it
- **No page chosen:** the address answers 404 Not Found
- **Published again:** the redirect stops when the page is live, and the page has its addresses back
- **A new address while it's off the site:** when you save it, the address the page had joins its [old addresses](documents-and-ids.md#old-addresses), and you can remove it there
- **A new page takes the address:** the redirect stops for good, and the address belongs to the new page. A page kept as a file doesn't take it
- **The page you chose leaves the site:** the address answers 404 Not Found until that page is live again. If you chose a page for that one too, visitors go straight there
- **At a set time:** you choose the page when you set the [unpublish time](#schedule)
- **Deleted for good:** when you delete the page, its redirects go too. When you delete the page you chose, the address answers 404 Not Found
- **A page kept as a file on GitHub:** can't have one, and you can't choose it for another page

While the page is off the site, each of its addresses is a row in the `redirects` table. An export doesn't hold them:

| Column | Holds |
| :--- | :--- |
| `url` | The address, like `/summer-offer/` |
| `row_id` | The `@id` of the page you unpublished |
| `target_id` | The `@id` of the page you chose, or empty when you chose none |

### Schedule

A schedule is a [task](../gateway/incoming.md#tasks) of the page, so the gateway keeps the time and starts it. For new prices from 1 January, save them as the page's draft and set its publish time.

- **Until then:** the live page stays as it is, and a page that was never published stays a draft
- **At the publish time:** the page goes live as if you pressed **Publish** then, with its blocks and new media
- **At the unpublish time:** the page leaves the site and its lists, and is a draft again. Its address redirects to the page you chose, or answers 404 Not Found. See [Redirect](#redirect)
- **Both times:** the unpublish time comes after the publish time. A page that isn't live needs a publish time before it can have an unpublish time, and loses both when you cancel the publish time
- **Changed or cancelled:** the old time never runs. The page goes live and its time is removed in one transaction, so a retry never publishes what you wrote afterwards
- **Publishing or unpublishing by hand:** removes the time that did the same. Archiving the page removes both
- **Who can change a scheduled draft:** only a person with the `publish` permission, because what they save goes live without anyone pressing **Publish**. An app can't save it at all. The same goes for each block and media record the page uses
- **A promotion:** takes both times too. At the unpublish time it leaves every page it shows on, and is a draft again. It has no address, so there's no redirect
- **A page kept as a file on GitHub:** it holds its own publish time, which the site checks each hour. It has no unpublish time

## Change sets

A change set groups the drafts of one piece of work, so a person reviews them together and publishes them in one step. For example, an assistant that edits twelve pages saves them into one change set, and the person publishes the twelve or none.

A change set is a document of its own, a schema.org `UpdateAction`, as JSON in the `data` column of its row:

```json
{
  "@type": "UpdateAction",
  "@id": "c4w9",
  "name": "New spring prices",
  "agent": { "@id": "u5n2" },
  "actionStatus": "ActiveActionStatus",
  "startTime": "2026-12-17T09:30:00Z",
  "object": [{ "@id": "p8x2k" }, { "@id": "p3d1n" }]
}
```

| Field | Holds |
| :--- | :--- |
| `name` | What a person reads in a list |
| `agent` | Whoever started it |
| `object` | The documents in it |
| `actionStatus` | `ActiveActionStatus` while it's open, and `CompletedActionStatus` once it's published |
| `startTime` | When it started |
| `endTime` | Added once it's published |

- **Saving into one:** a `save` can name a `changeSet`. The drafts are saved as usual, each with its own revision, and each document is added to `object`
- **One at a time:** a document is in one open change set at a time. A save into another one is refused, with the name of the set that holds it
- **Publishing:** `publish` with a change set's `@id` publishes every document in it in one transaction, with their blocks and new media. The site shows all of them or none. It needs the `publish` permission, and the same rights over each document as publishing it alone
- **Discarding:** a person with the rights to publish it, or its `agent`, can discard a set. The gateway's storage code saves each document's revision from before the set as a new revision, archives the documents the set created, and archives the set. Nothing is deleted
- **Not scheduled:** a change set publishes when a person publishes it. A [schedule](#schedule) belongs to one document, so a document with a publish time can't join a change set, and one in an open set can't get a time
- **Reading:** `get` and `list` read a change set like any other document, with the `@type` `UpdateAction`. The MCP server's `list_change_sets` and `publish_change_set` are these operations
- **No new operation:** change sets use `save`, `publish`, `get`, `list`, and `archive` of the [storage contract](../gateway/storage.md#operations), so every storage provider already handles them

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

- When you restore a backup, do publish times that have passed run at once, or wait for a person?
- Does the editor warn you when you unpublish a page that other pages link to?
- How does the editor show a publish time that keeps failing?
