# Security

Every site Morpheme builds sends the same security headers and a Content Security Policy of its own on each page, and keeps scripts away from sessions and stored content

The `_headers` file the build writes, which the host adds to every page and file:

```text
/*
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: frame-ancestors 'self'
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cross-Origin-Opener-Policy: same-origin-allow-popups
  Cross-Origin-Resource-Policy: same-origin
  Reporting-Endpoints: csp="/api/csp-report"
```

## Headers

The rules are the same on every site and every host, so a theme or an app never sets them.

| Header | Value | Why |
| :--- | :--- | :--- |
| `Strict-Transport-Security` | `max-age=31536000`, without `includeSubDomains` | Always HTTPS, and another service on a subdomain isn't affected |
| `X-Content-Type-Options` | `nosniff` | A file is what its content type says |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Other sites see the domain a visitor came from, never the page |
| `frame-ancestors` and `X-Frame-Options` | `'self'` and `SAMEORIGIN` | Only the site's own editor may show a page in a frame, so no other site can trick a click |
| `Permissions-Policy` | Camera, microphone, and location off | No page or embed asks for them |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | A site that opens a page can't be read by it, and sign-in and payment popups still work |
| `Cross-Origin-Resource-Policy` | `same-origin` on pages and the Worker's answers | Other sites can't read them. Media files are left open, so they can be shared |

## Content Security Policy

Each page carries a policy of its own in a `meta` element that comes first in its `head`, because it names the page's own scripts:

- **Scripts by hash:** `script-src` lists the SHA-256 hash of each script the page has, and never `unsafe-inline` or `unsafe-eval`. A script that isn't in the build doesn't run
- **Hosts from apps:** a host appears only when an installed app lists it in `csp`, or when the page uses a video from it. See [Roles](../apps/permissions.md#roles)
- **Closed by default:** `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, and `form-action` limited to the site and the hosts a form app lists
- **Trusted Types:** `require-trusted-types-for 'script'`, so a script can't write a string into the page as HTML. Code that must write HTML does it through a policy that sanitizes
- **Reports:** a violation goes to the Worker at `/api/csp-report`, which keeps the blocked address without its query string and shows it in the editor's site check. A change to the policy first runs report-only

## Cookies

- **Name:** a session cookie starts with `__Host-`, so only the exact site can set it
- **Flags:** `HttpOnly`, `Secure`, and `SameSite=Strict` for the editor session, `Lax` only for the short sign-in step that has to come back from the provider
- **Session:** only the Worker can read it, so the browser's scripts never hold the provider's token. See [The auth contract](../gateway/auth.md#the-auth-contract)
- **Visitors:** a site sets no cookie of its own. An app that does lists it in `cookies`, and the [Cookie banner](../apps/preinstalled/cookie-banner.md) asks first

## Content from people

Text a person types is data, never code:

- **Markdown and comments:** the site turns them into HTML with an allowlist of elements and attributes. There are no `script` elements, no `on…` attributes, and no `javascript:` links. A link that leaves the site gets `rel="noopener"`
- **No raw strings:** the editor and the site never set `innerHTML` from stored content. Where HTML must be inserted, the browser's `setHTML()` sanitizes it, and older browsers use the build's own sanitizer
- **SVG:** a person can't upload an SVG as an image or a file. Only the logo and the favicon stay SVG, and they're cleaned to an allowlist when they're saved. The build checks every other SVG in the public folder, a theme, or an app, and fails on a script, an event handler, or a link to another site. One opened on its own is served with `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox`, so no script runs and nothing loads from outside. The build also fails on an SVG in a [block's](blocks.md#build-from-components) code or folder: a block names its icon, and the icon component cleans it and draws it
- **Messages between frames:** the editor and its preview check the sender's `origin` before they act on a message

## Outside code

- **Subresource Integrity:** every script or style the page loads from another host has an `integrity` hash and `crossorigin="anonymous"`. A host that can't give a stable file can't be listed
- **Load on request:** an embed, like a video, loads nothing from its host before the visitor presses play. See [Embeds](media.md#embeds)
- **Connections:** `connect-src` lists the hosts an app's scripts may call in the browser. On the server, the [gateway](../gateway/overview.md) refuses every host an app didn't declare in `hosts`, keeps its secrets out of the app's code, and logs and limits its calls. A plugin app lists none and can't fetch

## Read more

- [Gateway](../gateway/overview.md), for the one place where permissions, secrets, logging, and rate limits are enforced
- [Apps](../apps/overview.md), for `csp`, `hosts`, `cookies`, and roles
- [Media](media.md), for embeds that load on request
- [Accessibility](../foundations/accessibility.md), the other guarantee a base theme keeps
- [Performance](performance.md), for what the page loads and when
- [Web Security](https://web.dev/learn/security) and [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/CSP) on the web

## What's missing

- The endpoint `/api/csp-report` and the site check's list of violations

## Open questions

None.
