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
- It also brings calls from outside, events, timed tasks, and form messages to an app, and applies an app's block and limit rules. An app calls `gateway.tasks.*` for tasks and `gateway.rules.*` for rules
- Each contract always returns a fixed shape, so the CMS always gets what it needs
- The gateway has two storage providers of its own, the database and GitHub, because the CMS needs one to work. Every other provider is an app that fills in a contract. See [Write a provider](providers.md)
- Runs in each site's own deployment, on any host. Morpheme runs only the Appstore

## One gateway, many contracts

A contract is the set of operations one kind of outside source must answer, and the shape each one returns. The gateway holds them side by side:

| Contract | Calls | Filled in by | Details |
| :--- | :--- | :--- | :--- |
| Storage | `get`, `list`, `urls`, `save`, `publish`, `archive`, `restore`, `delete`, `history`, `usage`, `publishDue` | The gateway's own database and GitHub providers, or a storage provider app, for another database | [Storage contract](data.md#storage-contract) |
| Media | `upload`, and `put`, `delete`, `list`, `address`, `transform` for the provider | A media provider app, for files | [Media providers](data.md#media-providers) |
| Auth | `start`, `finish`, `signOut` | A sign-in app, for a provider that checks who a person is | [The auth contract](apps.md#the-auth-contract) |
| Backup | `list`, `create`, `restore` | The host's app for its own restore points, and a destination app for each place exports go | [The backup contract](backups.md#the-backup-contract) |
| Deploy | `preview`, `publish`, `discard`, `update` | A host app, for where the site's code runs | [The deploy contract](apps.md#the-deploy-contract) |
| Email | `send` | An email sender app, for a mail service | [An email sender](apps.md#an-email-sender) |
| API | `fetch` | Nothing. It's the contract every other outside call goes through | [The API contract](#the-api-contract) |

Operations with the same name never clash, because a call always names its contract: `gateway.storage.restore` brings back an archived document, and `gateway.backup.restore` restores the site to a restore point.

## What the gateway enforces

The same four rules apply to every contract, so no provider, app, or part of the CMS has to enforce them itself:

- **Permissions:** an app lists what it needs in its `app.json`: the site's data and functions in [`permissions`](apps.md#permissions), outside hosts in `hosts`, and calls from outside in `receives`. The editor shows all of it when a person installs the app. The gateway refuses every call outside it: a host the app didn't declare, a document type it didn't ask for, a document its reader may not see. Morpheme shows the permissions and takes no responsibility for the platform behind them
- **Secrets:** a token or key is a settings field with `secret: true`. You type it on the app's page in the editor, and it can't be read back: the page shows only that it's set. It's stored encrypted in the installation's database, never in the repository. Without a database, or without the Worker's secret `MCP_VAULT_KEY` that encrypts it, it can't be saved, and the app's page says so. Only the gateway reads it, and it adds the secret to the outgoing request itself. The app's code, the browser, the log, and the documents an app reads never hold it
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
| `secretHeader` | Optional. The header that holds the secret, without `Bearer`. The gateway refuses `Cookie`, `Host`, and `Set-Cookie` |

It returns the same shape every time:

| Returns | Holds |
| :--- | :--- |
| `ok` | `true` for a 2xx answer |
| `status` | The status code, or `0` when nothing answered |
| `headers` | The answer's headers, without `Set-Cookie` |
| `body` | The answer's JSON, or its text |
| `error` | When `ok` is `false`: `{ "code": "failed", "message": "…" }`, with a code from the table above |

- **Hosts are declared:** an app lists the hosts its server code may call in `hosts` in `app.json`. A call to any other host returns `denied`, and the app's information in the editor lists each host, before and after you install it
- **Connectors only:** only an app with the role `connector` has `hosts`. A plugin has no outside access. See [Roles](apps.md#roles)
- **Own secrets only:** a `secret` the app doesn't declare returns `denied`, and one that isn't set returns `failed`. An answer that holds the secret returns `failed` too, so a service can't send it back to the app
- **The browser is separate:** the hosts a visitor's browser may load from are the app's `csp`, and a browser never calls the gateway
- **Time and size:** a call has 10 seconds, and its body and its answer each hold at most 1 MiB, so a slow or large answer can't hold the site's Worker. A longer job is a task the app schedules, not one long call. Morpheme's choice
- **Rate limit:** an app makes at most 60 calls a minute to each host, and a call over it returns `rate-limited`. A host with many servers can count each one by itself. Morpheme's choice
- **Redirects:** the gateway follows at most three redirects, and only to the same host. A redirect to any other host returns `denied`, also to another host the app declared. Morpheme's choice
- **MCP servers:** a call a connector's server code makes to its own MCP server has the same time limit and rate limit, and writes the same line to the log

## What comes to an app

An app's `worker.js` exports up to five functions, and the gateway calls them:

```ts
export default {
  async fetch(request, context) {},
  async receive(call, context) {},
  async event(event, context) {},
  async task(task, context) {},
  async check(message, context) {},
}
```

| The app | Declares | Its code |
| :--- | :--- | :--- |
| Answers the site's own pages and the editor, at `/api/<id>/` | Nothing | Answers in `fetch` |
| Takes [calls from outside](#calls-in) | `receives` | Gets each in `receive` |
| Hears about [changes](#events) | `events` in `permissions` | Gets each in `event` |
| Runs something [later or on a schedule](#tasks) | `tasks`, or calls `gateway.tasks.save` | Gets each in `task` |
| [Checks form messages](#check-before) | `check` in `permissions` | Answers in `check` |
| Sets [block and limit rules](#block-and-limit-rules) | `rules` in `permissions` | Calls `gateway.rules` |

An app that fails or is too slow never stops a save, a publish, or a page.

Anyone on the internet can call the routes under `/api/<id>/`. The gateway limits how often each visitor may, [block and limit rules](#block-and-limit-rules) apply, and the app asks `context.mayEdit()` before it shows or changes anything private. A call from a service belongs in [`receives`](#calls-in), where the gateway checks the sender.

### What the code gets

Server code gets no keys, databases, cookies, or GitHub access. Its second argument, `context`, holds four helpers:

| Helper | Does |
| :--- | :--- |
| `mayEdit()` | Returns `true` when the person who sent the request may edit the site, and `false` otherwise, or when there's no request. It never returns a key |
| `waitUntil(work)` | Finishes `work` after the answer is sent |
| `mcp.call(tool, args)` | Calls a tool listed in the connector's `mcp.tools` on its own MCP server, with the connection the site owner made |
| `notify(message)` | Sends a notification to the phones that turned on the editor's notifications. `message` holds a `type`, an `id`, a `text`, and optionally `error` and `to`, the editor page it opens |

For the site's content, the code calls `gateway.storage`, to [read](data.md#reading-from-an-app) and to [save drafts](data.md#saving-from-an-app).

- **No sign-in headers:** the request arrives without `Cookie` and `Authorization`, and the answer is sent without `Set-Cookie`
- **Time limit:** a function has 30 seconds. Morpheme's choice
- **Failures:** a `fetch` that throws, returns no `Response`, or is too slow answers `500` without the error's text, and the error goes to the site's log
- **Not a sandbox:** `worker.js` runs in the same Worker as the CMS, so the [build check](#what-server-code-may-use) is a rule, not a lock. The store accepts [full code](apps.md#places-and-access) only from first-party publishers

### What server code may use

The build reads each app's `worker.js`, `texts.ts`, and every file they import before they go into the Worker. Server code gets what it needs through `gateway` and [the context](#what-the-code-gets), so it has no reason to reach further:

```js
import { gateway } from '@morphemecms/cms/gateway';
import { toEvent } from './events.js';

export default {
  async fetch(request) {
    const { body } = await gateway.api.fetch({ host: 'api.example.com', path: '/events' });
    return Response.json(body.map(toEvent));
  },
};
```

- **Imports:** the app's own `.js`, `.mjs`, `.ts`, `.mts`, and `.json` files, each named with its extension, `@app/self`, `@morphemecms/cms/gateway`, and `@morphemecms/cms/lib/colors`, `lib/dynamic-colors`, and `lib/hooks`. No package, no Node or Cloudflare module, no file outside the app's folder, and no `package.json` in it
- **Names:** the language and the web's data APIs, like `Response`, `URL`, `JSON`, `crypto`, `console`, and `setTimeout`. Not `fetch`, `WebSocket`, `process`, `globalThis`, `eval`, `require`, or `import.meta`
- **Built-in objects:** code can't change one, like `JSON`, and can't use `.constructor`, `.prototype`, `__proto__`, `getPrototypeOf`, or `setPrototypeOf`. `this` works only in a class
- **Check:** `npm run check` fails and names the file and the line
- **Build:** the site still builds, with the app's server code left out of `worker/apps.js`, and the app's page in the editor says why. An app in the site's own `src/apps/` that's written to an older [app contract](apps.md) is treated the same way
- **What it can't see:** the check reads the code without running it, so a name built while the code runs, or a built-in kept in a variable, gets past it. It doesn't read a block's code, which also runs in the Worker when a page is drawn

## Calls in

A service outside the site can call an app, like a payment service that says an order is paid. The app declares each call, and how the sender proves who it is, in `receives`. The gateway checks the proof before any of the app's code runs:

```json
"receives": [
  { "name": "paid", "verify": "standard-webhooks", "secret": "signingSecret" }
]
```

| Field | Required | Value |
| :--- | :--- | :--- |
| `name` | yes | The call's name. Its address is `/api/<id>/in/<name>` |
| `verify` | yes | `standard-webhooks`, `hmac-sha256`, or `token` |
| `secret` | yes | The name of the app's `secret` setting that holds the key |
| `header` | with `hmac-sha256` and `token` | The header that holds the signature or the token |

| `verify` | The gateway checks |
| :--- | :--- |
| `standard-webhooks` | The [Standard Webhooks](https://www.standardwebhooks.com) signature, and that the call is at most five minutes old, so an old call can't be sent again |
| `hmac-sha256` | An HMAC-SHA256 of the body, in hexadecimal, with or without `sha256=` in front |
| `token` | That the header holds the key itself |

- **No unchecked calls:** every call in `receives` has a `verify`. A call that fails it gets `401`, is logged, and never reaches the app
- **What the code gets:** `receive` gets the call's `name`, `headers`, and `body`, without the header that holds the token
- **Answer:** the sender gets `200` when `receive` returns, and `500` when it fails, so the service tries again
- **Repeats:** a service can send one call twice, so handling it a second time must change nothing
- **Connectors only:** a call from outside is outside access, so only a connector has `receives`
- **Address:** the app's page in the editor shows each call's address, for you to copy into the service

## Events

An app can hear when a document changes, like a published post that a newsletter connector sends out. It names the changes in `events` on the type's entry in [`permissions`](apps.md#permissions), and each change then calls `event`:

```json
{ "operation": "publish", "@type": "BlogPosting", "@id": "p8x2k" }
```

- **The changes:** `save`, `publish`, `archive`, `restore`, and `delete`, the storage contract's own names. A scheduled page sends `publish` when it goes live, and a new form message sends `save` for its `Message`
- **No content:** an event holds the `@type` and the `@id` only. The app reads the document with `gateway.storage.get`, so an event never shows more than `permissions` allows
- **After the change:** the change is done before the event is sent, so an app can't delay or stop it
- **At least once:** a failed event is sent again, and one can arrive twice
- **Not its own:** an app gets no event for a change it made itself

## Tasks

An app runs something on a schedule or later. A schedule is in `app.json`, with schema.org's `repeatFrequency`:

```json
"tasks": [{ "name": "sync", "repeatFrequency": "PT1H" }]
```

Its code saves a task for one time, with schema.org's `scheduledTime`:

```ts
await gateway.tasks.save({
  name: 'reminder-b4m9',
  scheduledTime: '2027-01-05T09:00:00Z',
  data: { booking: 'b4m9' },
})
```

| Operation | Takes | Does |
| :--- | :--- | :--- |
| `save` | A `name`, a `scheduledTime`, and optional `data` | Saves the task, in place of one with the same name |
| `delete` | A `name` | Removes the task |

- **When it runs:** the site's scheduled task starts it within a few minutes after its time, and `task` gets its `name` and `data`
- **Shortest schedule:** `PT5M`, every five minutes. Morpheme's choice
- **Long jobs:** a task that can't finish in one call saves the next one

## Check before

A spam filter looks at a form message before it's saved. It asks for `check` on `Message` in [`permissions`](apps.md#permissions), and answers for each message:

```json
{ "contract": "storage", "type": "Message", "operations": ["check"] }
```

```ts
export default {
  async check(message) {
    const result = await gateway.api.fetch({
      host: 'api.example-filter.com',
      path: '/v1/check',
      method: 'POST',
      secret: 'filterKey',
      body: message,
    })
    return { spam: result.ok && result.body.spam === true }
  },
}
```

- **Form messages only:** nothing else waits for an app, so no page and no save gets slower
- **Spam is archived:** a message an app calls spam is saved as `Archived`, so it sends no email and no event. It can be restored, and it's [deleted](data-model.md#archive-and-delete) like anything archived
- **No answer:** when the filter fails or is too slow, the message is saved as usual, so a real message is never lost
- **It can only mark:** the app can't change the message or refuse it

## Block and limit rules

A firewall app tells the gateway what to block and how often a visitor may call. The gateway applies the rules itself, so the app's code never sees a request. It asks for `rules` in [`permissions`](apps.md#permissions):

```ts
await gateway.rules.save({
  rules: [
    { ipAddress: '203.0.113.0/24' },
    { addressCountry: 'AQ' },
    { url: '/xmlrpc.php' },
    { userAgent: 'ExampleBot' },
    { url: '/api/', limit: 60 },
  ],
})
```

| A rule with | Matches |
| :--- | :--- |
| `ipAddress` | An IP address, or a range |
| `addressCountry` | A country, on a host that tells the visitor's country |
| `url` | Addresses that start with it |
| `userAgent` | A browser whose name holds it |
| `limit` | With `url` or alone: how many calls a visitor may make each minute |

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `save` | The app's rules | The saved rules, in place of the ones before |
| `list` | Nothing | The app's rules |
| `log` | Nothing | What the app's rules blocked: the time, `ipAddress`, `addressCountry`, `userAgent`, `url`, and the rule |

- **Before the page:** the gateway checks every request before the site answers, cached pages too. A blocked visitor gets `403`, and one over a limit gets `429`
- **Never locked out:** no rule applies to sign-in, to a signed-in person, or to a [call in](#calls-in) that passes its check, so you can always turn a firewall app off
- **Limits are approximate:** a host with many servers can count each one by itself
- **Personal data:** the log holds IP addresses, so it's deleted after seven days. Morpheme's choice

## Providers are apps

Apart from the gateway's own database and GitHub storage providers, Morpheme keeps no code for any provider. Where a contract needs one, a developer writes an app that fills it in, and a person installs it from the Appstore, like any app. Most providers need no code: they declare the service's hosts, how the admin connects, and one request for each operation, and the gateway makes the requests. See [A backup destination](apps.md#a-backup-destination), [A storage provider](apps.md#a-storage-provider), [An email sender](apps.md#an-email-sender), and [Media providers](data.md#media-providers).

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
- [Standard Webhooks](https://www.standardwebhooks.com), the signature scheme for calls in

## What's missing

- The rate limits of the other contracts.
- Signing other than a bearer token, like OAuth 2 refresh and request signatures, for `gateway.api.fetch`.
- Streaming bodies and uploads larger than the size limit.
- How `gateway.api.fetch` answers an app's request for a connector's MCP server.
- Signatures of calls in other than the three, like Stripe's, with its time in the signature header, or one made with a public key.
- How a permission reads the site's cookie list, and how a cookie scanner adds to it.
- A permission to change only some fields of a document, like a page's old addresses.
- How many times a failed event or task is tried again.
- The most rules an app may save.
- How an app learns which person is asking, beyond whether they may edit the site.
- How two apps are kept from setting each other off with events, again and again.
- How an app declares the roles it adds.
- The `permissions` of the preinstalled apps, like Redirects, which changes old addresses on every type of page.

## Open questions

- Should the site's admin be able to lower an app's rate limit?
