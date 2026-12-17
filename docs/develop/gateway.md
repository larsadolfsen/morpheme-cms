# Gateway

Each site has one gateway, the one place where its CMS and its apps reach anything outside themselves, through typed contracts for storage, media, auth, backup, deploy, email, and every other outside call

An app that saves a new lead to a CRM, with the key it never sees:

```ts
import { gateway } from '@morphemecms/cms/gateway'

const result = await gateway.api.fetch({
  host: 'api.example-crm.com',
  path: '/v1/contacts',
  method: 'POST',
  secret: 'crmKey',
  body: { email: lead.email, name: lead.name },
})

if (!result.ok) {
  console.warn(result.error.code)
}
```

The gateway checks that the app declared `api.example-crm.com`, adds the app's `crmKey` setting to the request, limits and logs the call, and returns the same shape whichever service answered.

## Overview

- One gateway per site, one API with a namespace for each contract: `gateway.storage.*`, `gateway.media.*`, `gateway.auth.*`, `gateway.backup.*`, `gateway.deploy.*`, `gateway.email.*`, and `gateway.api.*`
- Nothing calls out directly: not the CMS, not the editor, not the MCP server, and not an app
- Permissions, secrets, logging, and rate limits are enforced in one place
- Each contract always returns a fixed shape, so the CMS always gets what it needs
- Morpheme keeps no code for any provider. A provider is an app that fills in a contract
- Runs in each site's own deployment, on any host. Morpheme runs only the Appstore

## One gateway, many contracts

A contract is the set of operations one kind of outside source must answer, and the shape each one returns. The gateway holds them side by side:

| Contract | Calls | Filled in by | Details |
| :--- | :--- | :--- | :--- |
| Storage | `get`, `list`, `save`, `publish`, `archive`, `restore`, `delete`, `history`, `usage` | A storage provider app, for a database | [Storage contract](data.md#storage-contract) |
| Media | `upload`, and `put`, `delete`, `list`, `address`, `transform` for the provider | A media provider app, for files | [Media providers](data.md#media-providers) |
| Auth | `start`, `finish`, `signOut` | A sign-in app, for a provider that checks who a person is | [The auth contract](apps.md#the-auth-contract) |
| Backup | `list`, `create`, `restore` | The host's app for its own restore points, and a destination app for each place exports go | [The backup contract](backups.md#the-backup-contract) |
| Deploy | `preview`, `publish`, `discard` | A host app, for where the site's code runs | [The deploy contract](apps.md#the-deploy-contract) |
| Email | `send` | An email sender app, for a mail service | [An email sender](apps.md#an-email-sender) |
| API | `fetch` | Nothing. It's the contract every other outside call goes through | [The API contract](#the-api-contract) |

Operations with the same name never clash, because a call always names its contract: `gateway.storage.restore` brings back an archived document, and `gateway.backup.restore` restores the site to a restore point.

## What the gateway enforces

The same four rules apply to every contract, so no provider, app, or part of the CMS has to enforce them itself:

- **Permissions:** an app lists what it needs in its `app.json`, and the editor shows the list when a person installs it. The gateway refuses every call outside it: a host the app didn't declare, a contract it didn't ask for, a document its reader may not see. Morpheme shows the permissions and takes no responsibility for the platform behind them
- **Secrets:** a token or key is a settings field with `secret: true`. Only the gateway reads it, and it adds the secret to the outgoing request itself. The app's code, the browser, the log, and the app's `reads` never hold it
- **Logging:** each call writes one line to the site's log: the app, the contract and operation, the host, the result, and how long it took. Never a body, a header, or a secret. The app's page in the editor shows its recent failures
- **Rate limits:** each app has a limit per contract and per host. A call over the limit returns `rate-limited` without reaching the outside source, so one app can't use up a service's quota or a site's budget

## A fixed shape

Every operation returns what its table says, and nothing else. When something goes wrong, it returns an error with one of four codes, never a provider's own error:

| Code | Means |
| :--- | :--- |
| `denied` | The app, or the reader, may not do this |
| `rate-limited` | The app is over its limit for this contract or host |
| `conflict` | The document changed since the writer opened it. Only `gateway.storage.save` returns it |
| `failed` | The outside source didn't answer, or refused. The result's `error.message` says why |

The CMS, the editor, and every app handle these four and nothing provider-specific, so replacing a provider changes no code that calls the gateway.

## The API contract

Every call to an outside service that isn't storage, media, sign-in, backup, deploy, or email goes through `gateway.api.fetch`: a CRM, a booking system, an AI model, a payment page's status, a newsletter list. An app never uses `fetch` or an SDK's own network calls on the server.

| Takes | Holds |
| :--- | :--- |
| `host` | One of the hosts the app declared in `hosts` |
| `path` | The path and, in `query`, the query values. The gateway puts them in the address, so a value can't change the host |
| `method` | `GET`, `POST`, `PUT`, `PATCH`, or `DELETE`. `GET` by default |
| `headers` | Optional. The gateway refuses `Authorization`, `Cookie`, and `Host`, because it sets them |
| `body` | Optional. JSON, or text |
| `secret` | Optional. The name of one of the app's `secret` settings. The gateway sends it as a bearer token, or in the header named by `secretHeader` |

It returns the same shape every time:

| Returns | Holds |
| :--- | :--- |
| `ok` | `true` for a 2xx answer |
| `status` | The status code, or `0` when nothing answered |
| `headers` | The answer's headers, without `Set-Cookie` |
| `body` | The answer's JSON, or its text |
| `error` | When `ok` is `false`: `{ "code": "failed", "message": "…" }`, with a code from the table above |

- **Hosts are declared:** an app lists the hosts its server code may call in `hosts` in `app.json`. A call to any other host returns `denied`
- **Connectors only:** only an app with the role `connector` has `hosts`. A plugin has no outside access. See [Roles](apps.md#roles)
- **The browser is separate:** the hosts a visitor's browser may load from are the app's `csp`, and a browser never calls the gateway
- **Time and size:** a call times out after 10 seconds, and its body and its answer are each at most 1 MiB, so a slow or large answer can't hold the site's Worker. A longer job is a task the app schedules, not one long call
- **Rate:** an app may make 60 calls a minute to each host. The count is kept in memory by each running copy of the site's server code, so a site that runs many copies allows more in total
- **No redirect off the host:** the gateway follows a redirect only on the same host, up to three times, and returns `denied` for any other

## Providers are apps

Morpheme keeps no code for any provider. Where a contract needs one, a developer writes an app that fills it in, and a person installs it from the Appstore, like any app. Most providers need no code: they declare the service's hosts, how the admin connects, and one request for each operation, and the gateway makes the requests. See [A backup destination](apps.md#a-backup-destination), [A storage provider](apps.md#a-storage-provider), [An email sender](apps.md#an-email-sender), and [Media providers](data.md#media-providers).

- **Adding one never changes the rest:** a new database, sign-in option, host, or backup destination is a new app that fills in the same contract
- **Choosing:** the site's `src/site/config.ts` names the app that fills each contract, like `storage: { content: 'my-database-app' }`. The choice is in code, because the site reads it before the database exists
- **Any host:** the contracts say nothing about a host. A site runs on Cloudflare, a server, Firebase, Azure, or AWS by installing the apps that fill in its contracts there

## Why one gateway

- **One place to check:** with seven doors, seven places could forget a permission, leak a secret, or skip the log. With one, an audit reads one piece of code
- **No direct calls:** the pattern is an egress gateway, a single point that all outgoing traffic passes through, which makes the rules above possible
- **The CMS depends on a contract, never on a provider:** each contract is a port in the hexagonal sense. The CMS asks for what it needs, and whichever app fills the contract answers in the contract's shape
- **One API to learn:** a developer and an AI read one list of names, `gateway.<contract>.<operation>`, and every provider works the same way

## Read more

- [Apps](apps.md), for how an app declares its hosts, its secrets, and the contract it fills in
- [Data](data.md), for the storage and media contracts
- [Backups](backups.md), for the backup contract
- [Security](security.md), for the headers, the Content Security Policy, and sessions

## What's missing

- A rate limit that is counted across every running copy of the site's server code, which needs the storage contract.
- Where the editor sets an app's secret. Today a `PUT` to `/api/apps/<id>/secrets/<name>` does it, and the editor has no form for it yet.
- Signing other than a bearer token, like OAuth 2 refresh and request signatures, for `gateway.api.fetch`.
- Streaming bodies and uploads larger than the size limit.
- What an app may read or write in `gateway.storage` beyond the published, public documents, which needs a permission in its `app.json`. Until then an app only reads, as a visitor does, so an app that saves its own content type can't be built.
- `gateway.media.upload`, which makes the smaller sizes and the media record, and a way for an app to use `gateway.media`. Today the site's own code calls `put`, `delete`, `list`, `address`, and `transform`, and nothing calls them yet.
- The jobs other than `media-provider`: a backup destination, a storage provider, an email sender, and the auth and deploy contracts.
- How `gateway.api.fetch` answers an app's request for a connector's MCP server.

## Open questions

- Should the site's admin be able to lower an app's rate limit?
