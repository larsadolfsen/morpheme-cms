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

- One gateway per site, one API with a name for each contract: `gateway.storage.*`, `gateway.media.*`, `gateway.auth.*`, `gateway.backup.*`, `gateway.deploy.*`, `gateway.email.*`, and `gateway.api.*`
- Nothing calls out directly: not the CMS, not the editor, not the MCP server, and not an app
- Permissions, secrets, logging, and rate limits are enforced in one place
- It also works the other way: it brings calls from outside, events, timed tasks, and form messages to an app, and applies an app's block and limit rules. An app calls `gateway.tasks.*` for tasks and `gateway.rules.*` for rules. See [Calls, events, and tasks](incoming.md)
- Each contract always returns a fixed shape, so the CMS always gets what it needs
- You choose where the site's content and files are kept when you install the site: a database or GitHub, and a file storage. They're built into Morpheme. Every other provider, like an email service, is an app that fills in a contract. See [Providers](#providers)
- The gateway runs in each site's own deployment, on any host. Morpheme runs only the Appstore

## One gateway, many contracts

A contract is a fixed set of operations for one job, like storing content or sending email, and the shape each one returns. Whatever is outside must answer them. The gateway holds the contracts side by side:

| Contract | Calls | Filled in by | Details |
| :--- | :--- | :--- | :--- |
| Storage | `get`, `list`, `urls`, `save`, `publish`, `unpublish`, `archive`, `restore`, `delete`, `history`, `usage` | The [storage provider](storage-providers.md#storage-providers) you choose when you install the site: a database, or GitHub | [Storage contract](storage.md) |
| Media | `upload`, and `put`, `delete`, `list`, `address`, `transform` for the provider | The file storage you choose when you install the site | [Media providers](media.md#media-providers) |
| Auth | `start`, `finish`, `signOut` | A sign-in app, for a provider that checks who a person is | [The auth contract](auth.md#the-auth-contract) |
| Backup | `list`, `create`, `restore` | The host's app for its own restore points, and a destination app for each place exports go | [The backup contract](backup.md#the-backup-contract) |
| Deploy | `preview`, `publish`, `discard`, `update` | A host app, for where the site's code runs | [The deploy contract](deploy.md#the-deploy-contract) |
| Email | `send` | An email sender app, for a mail service | [An email sender](email.md#an-email-sender) |
| API | `fetch` | Nothing. It's the contract every other outside call goes through | [The API contract](api.md#the-api-contract) |

Two contracts can have an operation with the same name, because a call always names its contract: `gateway.storage.restore` brings back an archived document, and `gateway.backup.restore` restores the site to a restore point.

## What the gateway enforces

The same rules apply to every contract, so no provider, app, or part of the CMS has to enforce them itself:

- **Permissions:** an app lists what it needs in its `app.json`, and the gateway refuses every call outside it: a host the app didn't declare, a document type it didn't ask for, or a document its reader may not see
  - **Where it lists them:** the site's data and functions in [`permissions`](../apps/permissions.md#permissions), outside hosts in `hosts`, and calls from outside in `receives`
  - **What a person sees:** all of it, in the editor, when they install the app. Morpheme shows the permissions and takes no responsibility for the platform behind them
- **Secrets:** a token or key is a settings field with `secret: true`. Only the gateway reads it, and it adds the secret to the outgoing request itself
  - **Where you type it:** on the app's page in the editor. It can't be read back: the page shows only that it's set
  - **Where it's stored:** encrypted in the installation's database, never in the repository. Without a database, or without the Worker's secret `MCP_VAULT_KEY` that encrypts it, it can't be saved, and the app's page says so
  - **What never holds it:** the app's code, the browser, the log, and the documents an app reads
- **Logging:** each call writes one line to the site's log: the app, the contract and operation, the host, the result, and how long it took. Never a body, a header, or a secret.
- **Failures:** a call that fails is also kept in the site's database for 30 days, and the app's page in the editor shows it. So is an app's own code that crashes or takes too long to answer
  - **An entry holds:** the time, the app, what it tried to do, a host the app declared, and the result. Never the error's text, or anything the call sent
  - **The same failure again:** moves its entry to the new time, at most once a minute, so an app that fails all the time doesn't fill the database. Morpheme's choice
  - **Not kept:** a `conflict`, because it's part of normal saving. Morpheme's choice
- **Rate limits:** each app has a limit per contract and per host, except for uploads and [saves](../data/reading-and-saving.md#limits), which wait their turn. A call over the limit returns `rate-limited` without reaching the outside source, so one app can't use up a service's quota or a site's budget
- **Uploads:** an app can upload any number of files. Each running copy of the server uploads four of an app's files at a time, and the rest wait their turn, so an import leaves room at the database for the visitors' pages. Four is Morpheme's choice. The gateway reads a file when its turn comes, so an app doesn't change the file's `bytes` before the upload has answered. An app that imports many files sends them a few at a time, and splits them over several requests, because a request has [a time limit](incoming.md#what-the-code-gets) and the host limits its memory

## A fixed shape

Every operation returns what its table says, and nothing else. When something goes wrong, it returns an error with one of four codes, never a provider's own error:

| Code | Means |
| :--- | :--- |
| `denied` | The app, or the reader, may not do this |
| `rate-limited` | The app is over its limit for this contract or host |
| `conflict` | The document changed since the writer opened it. Only `gateway.storage.save` returns it |
| `failed` | The outside source didn't answer, or refused. The result's `error.message` says why |

The CMS, the editor, and every app handle these four and nothing provider-specific, so replacing a provider changes no code that calls the gateway.

## Providers

A provider is the place or service behind a contract. There are two kinds:

- **Where the content and the files are kept:** a database or GitHub for the content, and a file storage for the files. They're built into Morpheme and aren't apps, because the CMS needs them to work. You choose them when you install the site. See [Storage providers](storage-providers.md) and [Media contract](media.md)
- **Everything else:** sign-in, email, the host, and backup destinations. Each is an app that a developer writes and a person installs from the Appstore, and Morpheme keeps no code for any of them. Email and backup apps need no code. They declare the service's hosts, how the admin connects, and one request for each operation, and the gateway makes the requests. See [Write a provider](providers.md)

What both kinds share:

- **Adding one never changes the rest:** a new provider fills in the same contract, so nothing that calls the gateway changes. A new sign-in option, host, or backup destination is a new app
- **Choosing:** the site's `src/site/config.ts` names the providers the site runs on, like `storage: { content: 'd1', media: 'r2' }` and `deploy: { provider: 'cloudflare', pages: 'cached' }`. The choice is in code, because the site reads it before the database exists. See [Choose the services](../data/overview.md#choose-the-services)
- **Any host:** the contracts say nothing about a host. A site runs on Cloudflare, a server, Firebase, Azure, or AWS by choosing a database and a file storage that work there, and installing the apps that fill in the other contracts

## Why one gateway

- **One place to check:** with seven doors, seven places could forget a permission, leak a secret, or skip the log. With one, an audit reads one piece of code
- **No direct calls:** all outgoing traffic passes through one point, which makes the rules above possible. The pattern is called an egress gateway
- **The CMS depends on a contract, never on a provider:** the CMS asks for what it needs, and whichever provider fills in the contract answers in the contract's shape. In hexagonal architecture, a contract like this is called a port
- **One API to learn:** a developer and an AI read one list of names, `gateway.<contract>.<operation>`, and every provider works the same way

## Read more

- [Apps](../apps/overview.md), for how an app declares its hosts, its secrets, and the contract it fills in
- [Data](../data/overview.md), for the storage and media contracts
- [Backups](../develop/backups.md), for the backup contract
- [Security](../develop/security.md), for the headers, the Content Security Policy, and sessions
- [Standard Webhooks](https://www.standardwebhooks.com), the signature scheme for calls in

## What's missing

- The rate limits of the other contracts.
- Signing other than a bearer token, like OAuth 2 refresh and request signatures, for `gateway.api.fetch`.
- Streaming bodies and uploads larger than the size limit.
- How `gateway.api.fetch` answers an app's request for a connector's MCP server.
- Signatures of calls in other than the three, like Stripe's, with its time in the signature header, or one made with a public key.
- How a cookie scanner adds to the site's cookie list.
- A permission to change only some fields of a document, like a page's old addresses.
- How many times a failed event is tried again.
- The most rules an app may save.
- How an app learns which person is asking, beyond whether they may edit the site.
- How two apps are kept from setting each other off with events, again and again.
- How an app declares the roles it adds.
- The `permissions` of the preinstalled apps, like Redirects, which changes old addresses on every type of page.

## Open questions

- Should the site's admin be able to lower an app's rate limit?
