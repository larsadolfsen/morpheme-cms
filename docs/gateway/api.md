# API contract

Your app calls any service that has no contract of its own through the gateway, which adds your key and checks the host

This app saves a lead in a CRM, with a key its code never sees:

```ts
import { gateway } from '@morphemecms/cms/gateway'

const result = await gateway.api.fetch({
  host: 'api.example-crm.com',
  path: '/v1/contacts',
  method: 'POST',
  secret: 'crmKey',
  body: { email: lead.email, name: lead.name },
})
```

## The API contract

Storage, media, sign-in, backup, deploy, and email each have a contract, a fixed set of operations for one job. Your app calls every other outside service with `gateway.api.fetch`: a CRM, a booking system, an AI model, a payment page's status, or a newsletter list. On the server, an app never uses `fetch` or an SDK's own network calls.

### What you send

| Field | Holds |
| :--- | :--- |
| `host` | One of the hosts your app lists in `hosts` |
| `path` | The path. Query values go in `query`. The gateway puts both in the address, so a value can't change the host |
| `method` | `GET`, `POST`, `PUT`, `PATCH`, or `DELETE`. `GET` by default |
| `headers` | Optional. The gateway refuses `Authorization`, `Cookie`, and `Host`, because it sets them |
| `body` | Optional. JSON, or text |
| `secret` | Optional. The name of one of your app's `secret` settings. The gateway sends its value as a bearer token, in the `Authorization` header, or in the header that `secretHeader` names |
| `secretHeader` | Optional. The header that holds the secret, without `Bearer`. The gateway refuses `Cookie`, `Host`, and `Set-Cookie` |

### What you get back

The answer has the same shape every time:

| Field | Holds |
| :--- | :--- |
| `ok` | `true` for a 2xx answer |
| `status` | The status code, or `0` when nothing answered |
| `headers` | The answer's headers, without `Set-Cookie` |
| `body` | The answer's JSON, or its text |
| `error` | When `ok` is `false`: `{ "code": "failed", "message": "…" }`, with one of the [gateway's four codes](overview.md#a-fixed-shape) |

### Hosts

- **List them first:** your app lists each host its server code may call in `hosts` in `app.json`. A call to any other host returns `denied`. The app's information in the editor shows each host, before and after you install it
- **Connectors only:** an app with `hosts` is a connector. A plugin has no outside access. See [Roles](../apps/permissions.md#roles)
- **Redirects:** the gateway follows at most three, and only to the same host. A redirect to any other host returns `denied`, even to another host your app lists. Morpheme's choice
- **The browser is separate:** the hosts a visitor's browser may load from are in the app's `csp`. A browser never calls the gateway

### Secrets

- **Only your app's own:** a `secret` your app doesn't declare returns `denied`, and one that isn't set returns `failed`
- **Never sent back:** an answer that holds the secret returns `failed`, so a service can't send it back to the app
- **A connector's token:** the `token` for a connector's own MCP server is sent to that server only. A call with it to any other host returns `denied`

### Limits

- **Time and size:** a call has 10 seconds, and its body and its answer each hold at most 1 MiB, so a slow or large answer can't hold the site's Worker. For a longer job, your app schedules a [task](incoming.md#tasks) instead of making one long call. Morpheme's choice
- **Calls a minute:** an app makes at most 60 calls a minute to each host. A call over that returns `rate-limited`. A host with many servers can count each one by itself. Morpheme's choice

### MCP servers

When a connector's server code calls its own MCP server, the call has the same time limit and rate limit, and writes the same line to the log. An answer that holds the connector's token fails there too.

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
