# Backups

The CMS makes and restores backups only through the backup contract, so any host or backup destination can plug in, and an owner can roll the whole site back to an earlier point

```ts
export default defineSite({
  storage: { content: 'd1', media: 'r2' },
  deploy: { provider: 'cloudflare', pages: 'cached' },
  backup: 'd1-time-travel',
});
```

This site uses D1's own restore points. Each app with the job `backup-destination`, like a Dropbox app, declares a place for daily encrypted exports, and runs no code of its own. The editor lists the restore points of both in one place, **Settings › Backups**.

## Backups and history

History and backups answer different mistakes, so Morpheme keeps both.

| | History | Backup |
| :--- | :--- | :--- |
| Answers | "Put this page back as it was" | "The database or the account is gone or wrong" |
| Covers | One document, like a page, a global, or the site's settings | The whole site: every document and every file |
| Lives | In the same database, in the `revisions` table | Outside the database: with the host, or in a destination app's service |
| Reaches back | As far as `revisionsKept` allows, 50 saves by default | As far as the host and the destination apps keep points, 30 days by default |
| Who uses it | Any writer, in the editor | The admin, in **Settings › Backups** |

A restore point never replaces history, and history never replaces a restore point: a database that's lost takes its `revisions` table with it.

## The backup contract

Morpheme defines the operations, and apps fill them in: a host app for the host's own restore points, and a destination app for each place exports go. A destination app runs no code: the gateway makes its requests for it. Like the [storage contract](data.md#storage-contract), the backup contract is one of the [gateway](gateway.md)'s contracts, and nothing else in the CMS knows which app fills it.

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `list` | Nothing | The restore points of the host and of every destination app, newest first |
| `create` | An optional `name` | The new restore point |
| `restore` | A restore point's `@id` | The restore point that undoes this restore |

A restore point is a [`DataDownload`](https://schema.org/DataDownload):

| Field | Holds |
| :--- | :--- |
| `@id` | The source's own ID for the point, like a D1 bookmark or an object key |
| `name` | A name the admin gave it, or the time it was made, like `Before the redesign` |
| `dateCreated` | When the point was made, as an ISO 8601 time |
| `contentSize` | Its size in bytes, when the source knows it |
| `provider` | What holds it: the host's id, like `d1-time-travel`, or a destination app's id, like `dropbox-backup` |

- **Undo is a restore:** `restore` first makes a restore point of the site as it is now, and returns it. To undo a restore, restore that point. A source that can't return one can't restore
- **All or nothing:** a restore puts back every document and every file, or none. While it runs, the site shows its last published pages from the edge cache, and saving is refused with a message
- **Only admins:** `create` and `restore` need the `backups` permission, which only the admin has by default. See [Roles](content-types.md#roles). Every restore is written to the site's history, with who made it
- **Never silent:** the editor asks first, and names the point and what it replaces
- **Choosing the host's source:** `backup` in `src/site/config.ts` names it, next to the host and the storage services. Destination apps aren't named there: an app is active once installed, and a site can have several

## The host's restore points

The host's app fills in the contract with the host's own restore points, which need no outside access of their own. These are three examples:

| Source | Makes points | `restore` | Reaches back |
| :--- | :--- | :--- | :--- |
| `d1-time-travel` | Always, to the minute | Overwrites the database in place, and returns the bookmark that undoes it | 7 days on the free plan, 30 days on the paid plan |
| `turso-pitr` | Always, at every commit | Creates a new database from the point, points the site at it, and keeps the old one as the undo point | 24 hours to 90 days, by plan |
| `sqlite-file` | On `create`, as a copy of the file next to it | Replaces the file, and keeps the old one as the undo point | Until you delete the copies. For `morpheme dev` |

The retention of D1 and Turso comes from Cloudflare's [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) and Turso's [point-in-time recovery](https://docs.turso.tech/features/point-in-time-recovery) pages. A restore from a host point reaches back only as far as the host keeps it, so a site that needs more adds a destination app.

## Encrypted exports

An export is the same files as [`morpheme export`](cli.md), in one encrypted archive. It has two jobs: reach back further than the host, and survive the loss of the account. The CMS makes and encrypts it, then the gateway's backup contract pushes the encrypted bytes to each active [backup destination](apps.md#a-backup-destination), through the protocol the app declares. The app runs no code, and never sees a document or a file in the clear.

- **Who holds the key:** the owner. The site holds only a public key, so it can write backups and can never read one. `morpheme backup key` makes the key pair on the owner's computer, stores the public key as the site's `backupPublicKey` setting, and prints the private key once, to keep in a password manager. Restoring from an export asks for it, and Morpheme never stores it
- **How it's encrypted:** each archive gets its own random AES-256-GCM key, and the public key (RSA-OAEP) wraps that key, using the Web Crypto API on every host. A stolen token, bucket, or archive reveals nothing without the private key
- **Private documents:** an export includes them, like messages and accounts, because a restore needs them. That is why it's encrypted
- **Files:** an export copies each media file once, by its checksum, so the next export copies only new files and stays fast
- **Schedule:** a task on the site makes an export every day at 03:00 in the site's time zone, outside the hours most people write. It reads every row in pieces, and never runs while a restore runs
- **Restoring:** `restore` asks for the private key, makes a restore point of the site as it is now, and then replaces every document and file from the archive. It returns that point, so it can be undone
- **Kept:** the site setting `backupsKept` says how many exports a destination keeps, 30 by default, which matches the longest the host keeps its points. The oldest is deleted when a new one is written

## Checks

A destination is somewhere else, so the risk that remains is availability: a backup that never arrived, or one that can't be read when it's needed. Morpheme checks both.

- **Arrived:** after each `put`, the backup contract calls `list` and looks for the archive by name and size. A missing or different archive counts as a failed backup
- **Intact:** each archive's SHA-256 is written to the site's history when it's made. Once a month the backup contract calls `get` on the newest archive of each destination and compares the checksums, which needs no key
- **Test restore:** only the owner can open an archive, so the owner runs `morpheme backup verify` on their computer. It asks for the private key, restores the newest archive into a scratch database, `.morpheme/verify.sqlite`, and compares the counts of documents and files with the site's. The live site is never touched
- **Told:** **Settings › Backups** shows each destination's last backup that arrived, and the start screen warns the admin when no backup arrived in two days, or when no test restore ran in 90 days

## Files aren't versioned

History covers documents, not files. A media file keeps its address and Morpheme never overwrites it: replacing an image uploads a new file and a new media record, and every use points to the record, so the old file is still there until the media record is deleted for good. That is the only way a file is lost, and a restore point from an export brings it back.

## Example

An admin restores last Tuesday's export from the Dropbox app, then changes their mind. From the site's folder:

```sh
npx morpheme backup list
npx morpheme backup restore 2026-12-08T03-00-00Z
npx morpheme backup restore 2026-12-15T09-41-12Z
```

The first restore returns a restore point of the site as it was just before, here `2026-12-15T09-41-12Z`. The last command restores that point, which undoes the first restore.

## Read more

- [Gateway](gateway.md), for what every contract enforces
- [Data](data.md), for the storage contract, and for history and revisions
- [CLI](cli.md), for `morpheme backup`, `morpheme export`, and `morpheme import`
- [Data model](data-model.md#drafts-and-history), for revisions and `revisionsKept`
- [Roles](content-types.md#roles), for the `backups` permission
- [Apps](apps.md#a-backup-destination), for how an app declares a backup destination, with Dropbox as the example
- [Apps](apps.md#the-auth-contract), for the auth contract, which plugs in the same way

## What's missing

- Which hosts other than Cloudflare and Turso offer restore points, and the source for each
- A test of how long an export of a large site takes, to set the time of the daily task
- Archives over a service's size limit, like Dropbox's 150 MB for one upload, need the service's upload sessions, which a request template can't describe yet
- A `list` that comes in pages, which the request template can't follow yet

## Open questions

None.
