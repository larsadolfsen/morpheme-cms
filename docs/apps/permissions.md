# Permissions and roles

Your app lists what it uses of the site, and the gateway refuses everything else

This app reads, saves, and publishes events, hears when one is published, uploads files, and sends email:

```json
"permissions": [
  { "contract": "storage", "type": "Event", "operations": ["get", "list", "save", "publish"], "events": ["publish"] },
  { "contract": "media", "operations": ["upload"] },
  { "contract": "email", "operations": ["send"] }
]
```

## Permissions

An app uses only what its `permissions` list, and the gateway refuses the rest. Most entries name one of the gateway's contracts, a fixed set of operations for one job, like storing content. Without `permissions`, an app saves nothing, hears of nothing, and reads no more than a visitor.

| Field | On | Value |
| :--- | :--- | :--- |
| `contract` | Every entry | What the app uses, by its name in the gateway: `storage`, `media`, `email`, or `rules` |
| `type` | `storage` | The documents' `@type`. One type for each entry |
| `operations` | `storage`, `media`, and `email` | The operations the app may call. See the next table |
| `events` | `storage` | The changes the app [hears of](../gateway/incoming.md#events). It needs `get` in `operations` |

| Contract | Operations |
| :--- | :--- |
| `storage` | The [storage contract's](../gateway/storage.md) `get`, `list`, `save`, `publish`, `archive`, `restore`, and `history`. On `Message`, also `check`, which lets the app [check form messages](../gateway/incoming.md#check-before) |
| `media` | `upload` |
| `email` | `send` |
| `rules` | None. The whole entry is `{ "contract": "rules" }`, for [block and limit rules](../gateway/incoming.md#block-and-limit-rules) |

### What a person sees

- **At install:** the editor lists each entry in plain words, like "Reads and publishes events", "Reads form messages", or "Sends email as the site"
- **At an update:** an update that asks for more, or adds its first `worker.js` or `after-build.ts`, or a new hook, shows what's new, and waits for your yes
- **Its own content types:** an app lists them in `permissions` too, so the install shows everything it may do
- **In the history:** a revision an app saved names the app in `saved_by`, as `app:` and the app's id

### What an app may read and save

- **Reading:** for a type the app lists, `get` and `list` also return drafts and private documents. A mailing-list app that reads `Message` reads what visitors sent. For every other type, they return what a visitor sees. See [Reading from an app](../data/reading-and-saving.md#reading-from-an-app)
- **Saving:** `save` writes drafts of the types the app lists, with the blocks they place. It never publishes. See [Saving from an app](../data/reading-and-saving.md#saving-from-an-app)
- **Blocks:** an entry also covers the blocks its documents place, and the blocks inside those blocks. The app gets each one with `get` and its `@id`
- **Never covered as a block:** a page, a post, a person, or a private document. A private document, like a visitor's `Message`, places no blocks

### What no app may do

- **Delete:** no app can `delete`. It can `archive`, and [only a person deletes by hand](../data/archive-and-delete.md)
- **Change accounts, apps, or the site:** no app can save, publish, archive, or restore any of these, so no app can give itself more rights:
  - a `SoftwareApplication`: the install records, settings, and automations
  - a `Person`
  - a `Role`
  - the `WebSite`
  - an `AgreeAction`: a visitor's consent, which the core saves
- **Read secrets:** no app reads a `Person`'s private fields, an automation's `role`, `expires`, or `tokenHash`, or a `secret` setting. A filter, a sort, or a search can't match them either
- **Get around the list:** Morpheme's own apps list their permissions like any other app, and none has another way in

### Which code gets access

- **Server code only:** a block's own code gets nothing from `gateway.storage`
- **Sandboxed code:** hooks and `after-build.ts` run while the site builds. They get only the published documents that `permissions` list

## Places and access

Each kind of code runs in one place, with one access level:

- **Sandboxed:** hooks and `after-build.ts` run in a sandbox, a closed place with limits on time, memory, and output. They import only from their own folder and the CMS's public modules
- **Full:** blocks, components, pages, `editor.ts`, and `worker.js` run without a sandbox. The store accepts full code only from first-party publishers

An app that fails never fails the build. Its result is dropped, and the app's page in the editor shows the problem. [Server code that reaches too far](../gateway/incoming.md#what-server-code-may-use) is left out the same way, and `npm run check` fails on it.

## Roles

An app is a plugin or a connector. The difference is whether it reaches anything outside the site. Morpheme works it out from the app's `app.json`, so you never state it:

- **Connector:** an app with `hosts`, a host in `csp`, `receives`, an MCP server, or a [field for providers](app-json.md#fields-for-providers)
- **Plugin:** every other app

| | Plugin | Connector |
| :--- | :--- | :--- |
| **What it does** | Has no outside access | Sends data to an outside service, or loads code from one |
| **`hosts`** | Lists none | Lists every host its server code calls |
| **`csp`** | Lists none | Lists every host the browser needs |
| **`receives`** | Has none | Lists every call it takes from outside |
| **The gateway's `api` contract** | Its code may not call it | Its server code may call it |
| **Also** | | May call an MCP server, and add an image source to the editor's image picker |

A host the app didn't list is refused in both places:

- **On the server:** the gateway refuses any host that isn't in `hosts`
- **In the browser:** the site's Content Security Policy is built from the active apps' `csp`, so the browser refuses any host that isn't there

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
