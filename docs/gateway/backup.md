# Backup contract

The site makes and restores backups through one contract, whichever host or service keeps them

This site uses the restore points of its database on Cloudflare, named in `src/site/config.ts`:

```ts
backup: 'd1-time-travel',
```

## The backup contract

A restore point is the site as it was at one moment. The backup contract, one of the [gateway](overview.md)'s contracts, is the fixed set of operations that makes and restores these points. Morpheme defines the operations, and two kinds of apps fill them in:

- **A host app:** for the host's own restore points
- **A destination app:** for each place exports go. It runs no code: the gateway makes its requests for it

Nothing else in the CMS knows which app fills in the contract, as with the [storage contract](storage.md).

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `list` | Nothing | The restore points of the host and of every destination app, newest first |
| `create` | An optional `name` | The new restore point |
| `restore` | A restore point's `@id` | The restore point that undoes this restore |

Each restore point is a [`DataDownload`](https://schema.org/DataDownload):

| Field | Holds |
| :--- | :--- |
| `@id` | The source's own ID for the point, like a D1 bookmark or an object key |
| `name` | A name the admin gave it, like `Before the redesign`, or the time it was made |
| `dateCreated` | When the point was made, as an ISO 8601 time |
| `contentSize` | Its size in bytes, when the source knows it |
| `provider` | What holds it: the host's id, like `d1-time-travel`, or a destination app's id, like `dropbox-backup` |

### Restoring

- **The editor asks first:** it names the point and what it replaces
- **All or nothing:** a restore puts back every document and every file, or none
- **While it runs:** the site shows its last published pages from the edge cache, the copies kept close to visitors, and saving is refused with a message
- **Undo is a restore:** `restore` first makes a restore point of the site as it is now, and returns it. To undo a restore, restore that point. A source that can't return one can't restore
- **In the history:** every restore is written to the site's history, with who made it

### Permission and choice

- **Only admins:** `create` and `restore` need the `backups` permission, which only the admin has by default. See [Roles](../data/people-and-roles.md#roles)
- **The host's source:** `backup` in `src/site/config.ts` names it, next to the host and the storage services
- **Destination apps:** `src/site/config.ts` doesn't name them. An app is active once it's installed, and a site can have several

## A backup destination

An app with the job `backup-destination` says where the site's [encrypted exports](../develop/backups.md#encrypted-exports) go, like Dropbox, S3, or a WebDAV server. It runs no code on the site's server. It only declares a destination in `app.json`, and Morpheme's backup contract does the work through the protocol the app declares: it pushes each encrypted archive to the destination, and lists, gets, and deletes archives.

The `backupDestination` field has four parts:

| Part | Holds |
| :--- | :--- |
| `protocol` | How Morpheme talks to the service: `s3` for an S3-compatible API, `webdav`, or `http` for a service's own API, described by the app |
| `hosts` | Every host the gateway may call for this app. A call to any other host returns `denied` |
| `auth` | How the admin connects the service: `oauth2`, with its URLs and `scopes`, or `credentials`, with the setting fields it needs |
| `requests` | With `protocol: "http"` only: a request template for each of `put`, `list`, `get`, and `delete` |

### Requests

With `s3` and `webdav`, your app needs no `requests`, because Morpheme already speaks the protocol. The app declares the service's address and the settings the admin fills in.

With `http`, your app gives a request template for each operation, a description of the request to make:

- **Its parts:** a `method`, a `url`, `headers`, and an optional `body`
- **Its values:** only `{name}`, the archive's name, and `{token}`, the access token
- **For `list`:** it also says where the names, sizes, and times are in the answer
- **Data, never code:** it can't do anything but one declared request

### Example

A Dropbox app's `app.json`, in `src/apps/dropbox-backup/`:

```json
{
  "name": "Dropbox backup",
  "publisher": "Example Publisher",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "cloud_upload",
  "description": "Saves the site's encrypted backups to Dropbox.",
  "job": "backup-destination",
  "backupDestination": {
    "protocol": "http",
    "hosts": ["api.dropboxapi.com", "content.dropboxapi.com", "www.dropbox.com"],
    "auth": {
      "type": "oauth2",
      "authorizationUrl": "https://www.dropbox.com/oauth2/authorize",
      "tokenUrl": "https://api.dropboxapi.com/oauth2/token",
      "scopes": ["files.content.write", "files.content.read", "files.metadata.read"]
    },
    "requests": {
      "put": {
        "method": "POST",
        "url": "https://content.dropboxapi.com/2/files/upload",
        "headers": {
          "Authorization": "Bearer {token}",
          "Dropbox-API-Arg": "{\"path\":\"/{name}\",\"mode\":\"add\"}",
          "Content-Type": "application/octet-stream"
        }
      },
      "list": {
        "method": "POST",
        "url": "https://api.dropboxapi.com/2/files/list_folder",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
        "body": "{\"path\":\"\"}",
        "entries": "entries",
        "name": "name",
        "size": "size",
        "dateCreated": "server_modified"
      },
      "get": {
        "method": "POST",
        "url": "https://content.dropboxapi.com/2/files/download",
        "headers": { "Authorization": "Bearer {token}", "Dropbox-API-Arg": "{\"path\":\"/{name}\"}" }
      },
      "delete": {
        "method": "POST",
        "url": "https://api.dropboxapi.com/2/files/delete_v2",
        "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
        "body": "{\"path\":\"/{name}\"}"
      }
    }
  }
}
```

### What keeps it safe

- **No server code:** the app has no `worker.js`, so nothing of it runs on the site. Morpheme's own code makes the request the template describes, and a person can read the whole app in a minute
- **Only encrypted archives:** the CMS encrypts the export before it calls `put`, so the service never sees a document, a file, or the key. A destination can lose or refuse an archive, but never read one
- **The admin sees what it does:** before it's installed, the editor lists the app's hosts and scopes, like "Sends encrypted backups to api.dropboxapi.com and content.dropboxapi.com, and can read and write files in your Dropbox"
- **Private credentials:** a token or key is a settings field with `secret: true`:
  - it's [stored encrypted](overview.md#what-the-gateway-enforces) in the installation's database
  - the editor shows only that it's set, and it's never sent back to a browser
  - no [permission](../apps/permissions.md#permissions) returns it, and only the backup contract reads it
- **Least privilege:** an app declares the narrowest `scopes` that work, and the admin sees them. For Dropbox, that's an app folder, `Apps/<app name>/`, never the whole account
- **Protection against deletion:** what protects the archives depends on the service:
  - where a service can make a credential that only adds files, like an S3 token that can write and can't read or delete, the app asks for it, and the bucket's lock keeps what's written
  - where it can't, as with Dropbox, the encryption keeps the archives private, and the service's own file history protects against deletion

### Who may make one, and how many

- **Third parties allowed:** any publisher may make one, because the app runs no code and sees only encrypted data. The store's rule that full code comes only from first-party publishers doesn't apply to it
- **Several at once:** a site can have any number of destinations, like Dropbox and a bucket of its own, so losing one account never loses every copy
- **When one fails:** the exports to the others still run. **Settings › Backups** shows which one failed and when it last worked. See [Checks](../develop/backups.md#checks)

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
