# Calls, events, and tasks

Your app answers calls from outside, reacts to what happens on the site, and does work on a schedule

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
| Answers the site's own pages and the editor, at `/api/<app>/`, where `<app>` is the name of the app's folder | Nothing | Answers in `fetch` |
| Takes [calls from outside](#calls-in) | `receives` | Gets each in `receive` |
| Hears about [changes](#events) | `events` in `permissions` | Gets each in `event` |
| Runs something [later or on a schedule](#tasks) | `tasks`, or calls `gateway.tasks.save` | Gets each in `task` |
| [Checks form messages](#check-before) | `check` in `permissions` | Answers in `check` |
| Sets [block and limit rules](#block-and-limit-rules) | `rules` in `permissions` | Calls `gateway.rules` |

An app that fails or is too slow never stops a save, a publish, or a page.

Anyone on the internet can call the addresses under `/api/<app>/`:

- **Limits:** the gateway limits how often each visitor may call, and [block and limit rules](#block-and-limit-rules) apply
- **Private things:** your app asks `context.mayEdit()` before it shows or changes anything private
- **Calls from a service:** belong in [`receives`](#calls-in), where the gateway checks the sender

### What the code gets

Server code gets no keys, databases, cookies, or GitHub access. Its second argument, `context`, holds four helpers:

| Helper | Does |
| :--- | :--- |
| `mayEdit()` | Returns `true` when the person who sent the request may edit the site, and `false` otherwise, or when there's no request. It never returns a key |
| `waitUntil(work)` | Finishes `work` after the answer is sent |
| `mcp.call(tool, args)` | Calls a tool listed in the connector's `mcp.tools` on its own MCP server, with the connection the site owner made |
| `notify(message)` | Sends a notification to the phones that turned on the editor's notifications. `message` holds a `type`, an `id`, a `text`, and optionally `error` and `to`, the editor page it opens |

For the site's content, the code calls `gateway.storage`, to [read](../data/reading-and-saving.md#reading-from-an-app) and to [save drafts](../data/reading-and-saving.md#saving-from-an-app).

- **No sign-in headers:** the request arrives without `Cookie` and `Authorization`, and the answer is sent without `Set-Cookie`
- **Time limit:** a function has 30 seconds. Morpheme's choice
- **Failures:** a `fetch` that throws, returns no `Response`, or is too slow answers `500` without the error's text, and the error goes to the site's log
- **Not a sandbox:** `worker.js` runs in the same Worker, the site's server code, as the CMS, so the [build check](#what-server-code-may-use) is a rule, not a lock. The store accepts [full code](../apps/permissions.md#places-and-access) only from first-party publishers

### What server code may use

The build reads each app's `worker.js`, `texts.ts`, and every file they import before they go into the Worker. An app's server code gets what it needs through `gateway` and [the context](#what-the-code-gets), so it has no reason to reach further:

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

| | Allowed | Not allowed |
| :--- | :--- | :--- |
| **Imports** | The app's own `.js`, `.mjs`, `.ts`, `.mts`, and `.json` files, each named with its extension, `@app/self`, `@morphemecms/cms/gateway`, and `@morphemecms/cms/lib/colors`, `lib/dynamic-colors`, and `lib/hooks` | A package, a Node or Cloudflare module, a file outside the app's folder, or a `package.json` in it |
| **Names** | The language and the web's data APIs, like `Response`, `URL`, `JSON`, `crypto`, `console`, and `setTimeout` | `fetch`, `WebSocket`, `process`, `globalThis`, `eval`, `require`, or `import.meta` |
| **Built-in objects** | Using one, like `JSON` | Changing one, or using `.constructor`, `.prototype`, `__proto__`, `getPrototypeOf`, or `setPrototypeOf` |
| **`this`** | In a class | Anywhere else |

- **Check:** `npm run check` fails and names the file and the line
- **Build:** the site still builds, with the app's server code left out of `worker/apps.js`, and the app's page in the editor says why. An app in the site's own `src/apps/` that's written to an older [app contract](../apps/overview.md) is treated the same way
- **What the check can't see:** it reads the code without running it, so a name built while the code runs, or a built-in kept in a variable, gets past it. It doesn't read a block's code, which also runs in the Worker when a page is drawn

## Calls in

A service outside the site can call an app, like a payment service that says an order is paid. The app declares each call, and how the sender proves who it is, in `receives`. The gateway checks the proof before any of the app's code runs:

```json
"receives": [
  { "name": "paid", "verify": "standard-webhooks", "secret": "signingSecret" }
]
```

| Field | Required | Value |
| :--- | :--- | :--- |
| `name` | yes | The call's name. Its address is `/api/<app>/in/<name>` |
| `verify` | yes | `standard-webhooks`, `hmac-sha256`, or `token` |
| `secret` | yes | The name of the app's `secret` setting that holds the key |
| `header` | with `hmac-sha256` and `token` | The header that holds the signature or the token |

How the sender proves who it is:

| `verify` | The gateway checks |
| :--- | :--- |
| `standard-webhooks` | The [Standard Webhooks](https://www.standardwebhooks.com) signature, a proof made with the key, and that the call is at most five minutes old, so an old call can't be sent again |
| `hmac-sha256` | An HMAC-SHA256 of the body, in hexadecimal, with or without `sha256=` in front |
| `token` | That the header holds the key itself |

- **No unchecked calls:** every call in `receives` has a `verify`. A call that fails it gets `401`, is logged, and never reaches the app
- **What the code gets:** `receive` gets the call's `name`, `headers`, and `body`, without the header that holds the token
- **Answer:** the sender gets `200` when `receive` returns, and `500` when it fails, so the service tries again
- **Repeats:** a service can send one call twice, so handling it a second time must change nothing
- **Connectors only:** a call from outside is outside access, so an app with `receives` is a connector
- **Address:** the app's page in the editor shows each call's address, for you to copy into the service

## Events

An app can hear when a document changes, like a published post that a newsletter connector sends out. It names the changes in `events` on the type's entry in [`permissions`](../apps/permissions.md#permissions), and each change then calls `event`:

```json
{ "operation": "publish", "@type": "BlogPosting", "@id": "p8x2k" }
```

- **The changes:** `save`, `publish`, `unpublish`, `archive`, `restore`, and `delete`, the storage contract's own names. A scheduled page sends `publish` when it goes live, and a new form message sends `save` for its `Message`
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
| `list` | Nothing | The tasks of whoever asks, the next one first |

- **When it runs:** the site's scheduled task runs each minute, so it starts a task within a minute after its time. The app's `task` gets the `name` and `data`
- **Shortest schedule:** `PT5M`, every five minutes. Morpheme's choice
- **Many at once:** each app starts up to 50 tasks a minute, so a long queue in one app doesn't hold up another app or the CMS. The rest start in the next runs. Morpheme's choice
- **The time:** `scheduledTime` ends in `Z` or an offset like `+01:00`. A time without one is refused
- **When one fails:** it's tried again after 1 minute, then after 2, 4, 8, and so on, at most an hour apart, and the others still run. Morpheme's choice
- **After 24 hours:** a task saved for one time isn't tried again once it has failed for 24 hours, which start over if its app was off for more than 2 hours meanwhile. It stays in `list` until you save it again, which starts it over, or delete it. Morpheme's choice
- **On a schedule:** a failing task is tried again until it works or its next set time comes, for at most 24 hours. It always starts at its next set time, with new tries, so it never stops for good
- **Who's told:** once a task has failed for 24 hours, the editor's start screen names the app and the task above everyone's [widgets](../apps/widgets.md), until the task works again or someone closes the card. A new failure shows it again
- **Morpheme's own:** the CMS uses tasks too, like to publish a [scheduled page](../data/status-and-history.md#schedule). These are tried again every minute and never stop, so a scheduled page isn't lost. An app reaches only its own tasks, so it can't save one that publishes a page
- **Needs a database:** the site's database holds the tasks
- **Long jobs:** a task that can't finish in one call saves the next one

## Check before

A spam filter looks at a form message before it's saved. It asks for `check` on `Message` in [`permissions`](../apps/permissions.md#permissions), and answers for each message:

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
- **Spam is archived:** a message an app calls spam is saved as `Archived`, so it sends no email and no event. It can be restored, and it's [deleted](../data/archive-and-delete.md) like anything archived
- **No answer:** when the filter fails or is too slow, the message is saved as usual, so a real message is never lost
- **It can only mark:** the app can't change the message or refuse it

## Block and limit rules

A firewall app tells the gateway what to block and how often a visitor may call. The gateway applies the rules itself, so the app's code never sees a request. The app asks for `rules` in [`permissions`](../apps/permissions.md#permissions):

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

Each rule names what it matches:

| A rule with | Matches |
| :--- | :--- |
| `ipAddress` | An IP address, or a range |
| `addressCountry` | A country, on a host that tells the visitor's country |
| `url` | Addresses that start with it |
| `userAgent` | A browser whose name holds it |
| `limit` | With `url` or alone: how many calls a visitor may make each minute |

The app calls three operations:

| Operation | Takes | Returns |
| :--- | :--- | :--- |
| `save` | The app's rules | The saved rules, in place of the ones before |
| `list` | Nothing | The app's rules |
| `log` | Nothing | What the app's rules blocked: the time, `ipAddress`, `addressCountry`, `userAgent`, `url`, and the rule |

- **Before the page:** the gateway checks every request before the site answers, cached pages too. A blocked visitor gets `403`, and one over a limit gets `429`
- **Never locked out:** no rule applies to sign-in, to a signed-in person, or to a [call in](#calls-in) that passes its check, so you can always turn a firewall app off
- **Limits are approximate:** a host with many servers can count each one by itself
- **Personal data:** the log holds IP addresses, so it's deleted after seven days. Morpheme's choice

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
