# Backup contract

The site makes and restores backups through one contract, whichever host or service keeps them

## The backup contract

Morpheme defines the operations, and apps fill them in: a host app for the host's own restore points, and a destination app for each place exports go. A destination app runs no code: the gateway makes its requests for it. Like the [storage contract](storage.md), the backup contract is one of the [gateway](overview.md)'s contracts, and nothing else in the CMS knows which app fills it.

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
- **Only admins:** `create` and `restore` need the `backups` permission, which only the admin has by default. See [Roles](../develop/content-types.md#roles). Every restore is written to the site's history, with who made it
- **Never silent:** the editor asks first, and names the point and what it replaces
- **Choosing the host's source:** `backup` in `src/site/config.ts` names it, next to the host and the storage services. Destination apps aren't named there: an app is active once installed, and a site can have several

## A backup destination

An app with the job `backup-destination` says where the site's [encrypted exports](../develop/backups.md#encrypted-exports) go, like Dropbox, S3, or a WebDAV server. It runs no code on the site's server. It only declares a destination in `app.json`, and Morpheme's backup contract does the work: it pushes each encrypted archive to the destination, and lists, gets, and deletes archives through the protocol the app declares.

The `backupDestination` field has four parts:

| Part | Holds |
| :--- | :--- |
| `protocol` | How Morpheme talks to the service: `s3` for an S3-compatible API, `webdav`, or `http` for a service's own API, described by the app |
| `hosts` | Every host the gateway may call for this app. A call to any other host returns `denied` |
| `auth` | How the admin connects the service: `oauth2`, with its URLs and `scopes`, or `credentials`, with the setting fields it needs |
| `requests` | With `protocol: "http"` only: a request template for each of `put`, `list`, `get`, and `delete` |

With `s3` and `webdav` the app needs no `requests`: Morpheme already speaks the protocol, and the app declares the service's address and the settings the admin fills in. With `http`, a request template has a `method`, a `url`, `headers`, and an optional `body`, and may use only `{name}`, the archive's name, and `{token}`, the access token. A `list` request template also says where the names, sizes, and times are in the answer. A request template is data, never code, so it can't do anything but one declared request.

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
  "role": "connector",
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

- **No server code:** the app has no `worker.js`, so nothing of it runs on the site. Morpheme's own code makes the request the request template describes, and the app is data a person can read in a minute
- **Only encrypted archives:** the CMS encrypts the export before it calls `put`, so the service never sees a document, a file, or the key. A destination can lose or refuse an archive, but never read one
- **Third parties allowed:** because the app runs no code and sees only encrypted data, any publisher may make one. The store's rule that full code comes only from first-party publishers doesn't apply to it
- **The admin sees what it does:** before it's installed, the editor lists the app's hosts and scopes, like "Sends encrypted backups to api.dropboxapi.com and content.dropboxapi.com, and can read and write files in your Dropbox"
- **Private credentials:** a token or key is a settings field with `secret: true`. It's [stored encrypted](overview.md#what-the-gateway-enforces) in the installation's database, shows in the editor only as set, is never sent back to a browser, and no [permission](../apps/permissions.md#permissions) returns it. Only the backup contract reads it
- **Least privilege:** an app declares the narrowest `scopes` that work, and the admin sees them. For Dropbox that's an app folder, `Apps/<app name>/`, never the whole account. Where a service can make a credential that only adds files, like an S3 token that can write and can't read or delete, the app asks for it and the bucket's lock keeps what's written. Where it can't, as with Dropbox, the encryption keeps the archives private, and the service's own file history is the protection against deletion
- **Several at once:** a site can run any number of destinations, like Dropbox and a bucket of its own, so losing one account never loses every copy
- **Failing:** a destination that fails never fails an export to the others. **Settings › Backups** shows which one failed and when it last worked. See [Checks](../develop/backups.md#checks)

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
