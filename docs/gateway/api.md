# API contract

Your app calls any service that has no contract of its own through the gateway, which adds your key and checks the host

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
- **Connectors only:** only an app with the role `connector` has `hosts`. A plugin has no outside access. See [Roles](../apps/permissions.md#roles)
- **Own secrets only:** a `secret` the app doesn't declare returns `denied`, and one that isn't set returns `failed`. An answer that holds the secret returns `failed` too, so a service can't send it back to the app
- **A connector's token:** the `token` for a connector's own MCP server is sent to that server only. A call with it to any other host returns `denied`
- **The browser is separate:** the hosts a visitor's browser may load from are the app's `csp`, and a browser never calls the gateway
- **Time and size:** a call has 10 seconds, and its body and its answer each hold at most 1 MiB, so a slow or large answer can't hold the site's Worker. A longer job is a task the app schedules, not one long call. Morpheme's choice
- **Rate limit:** an app makes at most 60 calls a minute to each host, and a call over it returns `rate-limited`. A host with many servers can count each one by itself. Morpheme's choice
- **Redirects:** the gateway follows at most three redirects, and only to the same host. A redirect to any other host returns `denied`, also to another host the app declared. Morpheme's choice
- **MCP servers:** a call a connector's server code makes to its own MCP server has the same time limit and rate limit, and writes the same line to the log. An answer that holds the connector's token fails there too

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
