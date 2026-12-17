# App contract

The app contract is the fixed set of things an app may use, so that a new version of Morpheme rarely forces an app to update

An app's server code calling a CRM with a key it never sees, and reading only what it declared:

```ts
import { gateway } from '@morphemecms/cms/gateway'

export default {
  async fetch(request, ctx) {
    const lead = await request.json()
    const result = await gateway.api.fetch({
      host: 'api.example-crm.com',
      path: '/v1/contacts',
      method: 'POST',
      secret: 'crmKey',
      body: { email: lead.email },
    })
    return Response.json({ saved: result.ok })
  },
}
```

The app imports only names the contract lists. It gets no `env`, no secret, and no binding of the site's host, and the gateway makes the call.

## Overview

- **One contract for every app:** this page is contract 1. An app written to it keeps working while Morpheme changes underneath
- **Only additions:** a new version of Morpheme may add to the contract. Removing or changing a name needs a new contract number, so a change inside Morpheme never reaches an app through a name the contract doesn't list
- **Checked, not trusted:** `npm run check` in a site and in an app's repository, the editor's deploy, and the Appstore's publish check refuse an app that uses anything outside the contract, with the file, the line, and the nearest allowed name

## The same for every app

Morpheme's own apps, like Blog, Cookie banner, and the Cookiescanner, get no more than an app from any other developer. There is no private import, no allowlist, and no extra binding for them.

- **When an app needs more:** the contract grows for everyone. A new gateway operation, a new read scope, or a new import is added here, and any developer's app may then use it
- **Collected in core, read through the API:** some data is better collected by the CMS itself and offered to apps to read. The list of cookies is one: core keeps the cookies each installed app declares in its `cookies`, and an app like the [Cookie banner](../apps/cookie-banner.md) reads that list and never needs a scan of its own
- **Saving documents:** an app lists the types and fields it saves in `writes`, like `[{ "type": "WebPage", "fields": ["previousUrls"] }]` for Redirects, and the gateway refuses the rest. Morpheme's own apps list theirs like any other app. See [Saving documents](apps.md#saving-documents)
- **Needing a capability:** an app that needs something only the host has, like a headless browser for scanning a site, declares it in `capabilities`, like `"capabilities": ["browser"]`. A plugin may not. The editor lists it when a person installs the app, and the context gives the app only what it declared. Any app may declare it

## What an app may use

| What | How |
| :--- | :--- |
| Outside calls and storage | The [gateway](gateway.md): `gateway.storage` for the site's content and the app's own, saved only as far as its [`writes`](apps.md#saving-documents) say, and `gateway.api.fetch` for every outside service |
| Its own context | The `ctx` its `worker.js` is given: `waitUntil`, `tools` for what only the site's server may do for it (saving to the site's repository, calling its connector's MCP server, notifying), and the `capabilities` it declared. Never the site's `env`, and never a secret: a `secret` setting is added by the gateway to the call it names |
| Site data | The scopes it lists in [`reads`](apps.md#reads) |
| Code of the CMS | The [imports](#imports) below |
| Code of the theme | The theme's parts by Material 3's name, like `@theme/ui/Button` and `@theme/blocks/Panel`. A theme provides them for every app |
| Its own files | Relative paths and `@app/self` |

An app never imports a site's own files (`@site/…`, `@data/…`), because it works on a new, empty site as well as on any other, and never uses `fetch`, `process.env`, or a host's SDK itself on the server.

## Imports

An app may import these paths of `@morphemecms/cms`, and no other. A hook or an `after-build.ts` runs in the sandbox and may import only its own folder, `@app/self`, `@morphemecms/cms/lib/colors`, `@morphemecms/cms/lib/dynamic-colors`, and `@morphemecms/cms/lib/hooks`. `npm run check:imports` fails when this list and `lib/public-imports.mjs` differ.

**The gateway.**

- `@morphemecms/cms/gateway`

**Blocks and their views.**

- `@morphemecms/cms/src/blocks`
- `@morphemecms/cms/src/inline`
- `@morphemecms/cms/src/standard/view`
- `@morphemecms/cms/src/standard/buttons/view`
- `@morphemecms/cms/src/standard/buttons/load`
- `@morphemecms/cms/src/standard/buttons/fields`
- `@morphemecms/cms/src/standard/cards/view`
- `@morphemecms/cms/src/standard/cards/load`
- `@morphemecms/cms/src/standard/carousel/view`
- `@morphemecms/cms/src/standard/carousel/load`
- `@morphemecms/cms/src/standard/checklist/view`
- `@morphemecms/cms/src/standard/checklist/load`
- `@morphemecms/cms/src/standard/expand/view`
- `@morphemecms/cms/src/standard/expand/load`
- `@morphemecms/cms/src/standard/imagegrid/view`
- `@morphemecms/cms/src/standard/imagegrid/load`
- `@morphemecms/cms/src/standard/imagegrid/filter.mjs`
- `@morphemecms/cms/src/standard/list/view`
- `@morphemecms/cms/src/standard/list/load`
- `@morphemecms/cms/src/standard/list/leading`
- `@morphemecms/cms/src/standard/steps/view`
- `@morphemecms/cms/src/standard/steps/load`
- `@morphemecms/cms/src/standard/table/view`
- `@morphemecms/cms/src/standard/table/load`
- `@morphemecms/cms/src/standard/video/view`
- `@morphemecms/cms/src/standard/video/load`

**The editor's parts, icons and texts.**

- `@morphemecms/cms/src/apps`
- `@morphemecms/cms/src/ui`
- `@morphemecms/cms/src/when`
- `@morphemecms/cms/src/ask`
- `@morphemecms/cms/src/icon`
- `@morphemecms/cms/src/iconColor`
- `@morphemecms/cms/src/i18n`
- `@morphemecms/cms/src/images`
- `@morphemecms/cms/src/schema`
- `@morphemecms/cms/src/theme`

**Site parts.**

- `@morphemecms/cms/site/site`
- `@morphemecms/cms/site/apps`
- `@morphemecms/cms/site/popups`
- `@morphemecms/cms/site/tracking.client`

**Helpers.**

- `@morphemecms/cms/lib/motion`
- `@morphemecms/cms/lib/breakpoints.mjs`
- `@morphemecms/cms/lib/imageLoading.mjs`
- `@morphemecms/cms/lib/snackbar`
- `@morphemecms/cms/lib/inline`
- `@morphemecms/cms/lib/blocks.mjs`
- `@morphemecms/cms/lib/cookieCategories.mjs`
- `@morphemecms/cms/lib/cspSources.mjs`
- `@morphemecms/cms/lib/colors`
- `@morphemecms/cms/lib/dynamic-colors`
- `@morphemecms/cms/lib/hooks`
- `@morphemecms/cms/lib/versions.mjs`
- `@morphemecms/cms/lib/appDefinition.mjs`

## Read more

- [Gateway](gateway.md), for the operations an app calls
- [Apps](apps.md), for `app.json`, the places code runs in, and the roles
- [Security](security.md), for the headers, the Content Security Policy, and sessions

## What's missing

- The contracts for auth, backup, deploy, and email. `gateway.api.fetch` is built, and so are `gateway.storage` (an app saves only what its `writes` lists) and the file side of `gateway.media` (`put`, `delete`, `list`, `address`, `transform`, for the site's own code).
- More capabilities than `browser`, which gives `ctx.capabilities.browser`, a headless browser for a connector that scans or renders other sites.
- Which names of each imported module are part of the contract. Today the check reads the path only.
- How long Morpheme keeps running an app written to an earlier contract after a new number.

## Open questions

None.
