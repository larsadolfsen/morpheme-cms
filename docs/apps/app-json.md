# app.json

Every app has an `app.json` that says what it is, what it needs, and what it may do

| Field | Required | Value |
| :--- | :--- | :--- |
| `name` | yes | The app's name |
| `publisher` | yes | Who made it |
| `license` | yes | An SPDX license, such as `MIT` |
| `version` | yes | The app's version, in semver |
| `morpheme` | yes | The Morpheme versions it works with, as a semver range |
| `icon` | yes | A Material Symbols name |
| `description` | yes | One sentence about what it does |
| `role` | yes | `plugin` or `connector`. See [Roles](permissions.md#roles) |
| `settings` | no | The settings form: its fields and their values. A field with `secret: true` holds a credential, stored encrypted in the database and never in the repository. See [Secrets](../gateway/overview.md#what-the-gateway-enforces) |
| `backupDestination` | no | Where backups go, for an app with the job `backup-destination`: its protocol, hosts, authentication, and requests. It needs no code. See [A backup destination](../gateway/backup.md#a-backup-destination) |
| `storageProvider` | no | The database it connects, for an app with the job `storage-provider`: its dialect, hosts, authentication, and requests. It needs no code. See [A storage provider](../gateway/storage-providers.md#a-storage-provider) |
| `emailSender` | no | How the site sends email, for an app with the job `email-sender`: its hosts, authentication, and one request. It needs no code. See [An email sender](../gateway/email.md#an-email-sender) |
| `mediaProvider` | no | Where the site's files live, for an app with the job `media-provider`: its hosts, authentication, and requests. It needs no code. See [Media providers](../gateway/media.md#media-providers) |
| `cookies` | no | The cookies it sets, with the setting that turns each on |
| `hosts` | no | Every host its server code may call through [`gateway.api.fetch`](../gateway/api.md#the-api-contract). A call to any other host returns `denied`. Connectors only |
| `csp` | no | The hosts a visitor's browser needs, per Content Security Policy directive. Connectors only |
| `permissions` | no | What of the site it may use: documents, files, email, events, form message checks, and rules. See [Permissions](permissions.md#permissions) |
| `receives` | no | The calls it takes from outside, and how each sender proves who it is. Connectors only. See [Calls in](../gateway/incoming.md#calls-in) |
| `tasks` | no | What it runs on a schedule, like `[{ "name": "sync", "repeatFrequency": "PT1H" }]`. See [Tasks](../gateway/incoming.md#tasks) |
| `job` | no | The one job the app does, from Morpheme's list of jobs, like `checkout` or `payment-method`. The list says whether one app or several may do it at a time. See [Small apps](overview.md#small-apps) |
| `requires` | no | The ids of the apps it can't work without, like `["payment"]`. See [Small apps](overview.md#small-apps) |
| `contentTypes` | no | The content types it needs, each a type from the catalog and, for pages, their address, like `[{ "type": "Event", "path": "/events/" }]`. See [Content types from apps](content-types.md) |
| `private` | no | The private types and fields the app adds, like `{ "types": ["Reservation"], "fields": { "Person": ["telephone"] } }`. The gateway's storage contract keeps them from readers who may not see them. See [Public and private](../develop/data-model.md#public-and-private) |

An unknown field fails the check. The app's texts are in English, in its own language file.

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
