# app.json

Every app has an `app.json` that says what it is, what it needs, and what it may do

The smallest `app.json` has only the required fields:

```json
{
  "identifier": "app_7c1e4a9b2d5f8036",
  "name": "Events",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "event",
  "description": "Lists your upcoming events on any page."
}
```

## Required fields

| Field | Value |
| :--- | :--- |
| `identifier` | The app's permanent ID: `app_` and 16 characters from `0` to `9` and `a` to `f`. Only an app you write has it, because an app from the Appstore has its ID as its folder name. See [The app's ID](overview.md#the-apps-id) |
| `name` | The app's name |
| `publisher` | Who made it |
| `license` | An SPDX license, such as `MIT` |
| `version` | The app's version, in semver |
| `morpheme` | The Morpheme versions it works with, as a semver range |
| `icon` | The name of a Material Symbols icon |
| `description` | One sentence about what it does |

## Optional fields

| Field | Value |
| :--- | :--- |
| `settings` | The settings form: its fields and their values. A field with `secret: true` holds a credential, like a key. It's stored encrypted in the database, never in the repository. See [Secrets](../gateway/overview.md#what-the-gateway-enforces) |
| `job` | The one job the app does, from Morpheme's list of jobs, like `checkout` or `payment-method`. The list says whether one app or several may do it at a time. See [Small apps](overview.md#small-apps) |
| `requires` | The ids of the apps it can't work without, like `["app_2b8f6d1c9e4a7053"]`. See [Small apps](overview.md#small-apps) |
| `contentTypes` | The content types it needs. Each has a type from the catalog and, for pages, their address, like `[{ "type": "Event", "path": "/events/" }]`. See [Content types from apps](content-types.md) |
| `private` | The private types and fields it adds, like `{ "types": ["Reservation"], "fields": { "Person": ["telephone"] } }`. The gateway's storage contract keeps them from readers who may not see them. See [Public and private](../data/public-and-private.md) |
| `permissions` | What it may use of the site: documents, files, email, events, form message checks, and rules. See [Permissions](permissions.md#permissions) |
| `tasks` | What it runs on a schedule, like `[{ "name": "sync", "repeatFrequency": "PT1H" }]`. See [Tasks](../gateway/incoming.md#tasks) |
| `cookies` | The cookies it sets, with the setting that turns each on |

### Fields that describe the app

These say more about the app in the editor:

| Field | Value |
| :--- | :--- |
| `applicationCategory` | What kind of app it is, which the app list filters by. One of `analytics`, `appearance`, `booking`, `email`, `forms`, `languages`, `payments`, `privacy`, `security`, `seo`, `shop`, and `social` |
| `keywords` | More words a search finds the app by, like `["calendar", "tickets"]` |
| `releaseNotes` | What's new in each version, by version number, like `{ "1.1.0": "Shows past events too." }`. Shown for an app from the Appstore |
| `screenshot` | Pictures of the app. See [Screenshots](#screenshots) |
| `thirdParty` | The code, fonts, and images from others that the app contains, like `[{ "name": "Example Calendar", "license": "MIT", "url": "https://example.com" }]` |

#### Screenshots

Screenshots are JPG files in the app's `screenshots/` folder, and `screenshot` lists them in the order they show. Each has these parts, and only `values` can be left out:

| Part | Value |
| :--- | :--- |
| `contentUrl` | The file's name: its place in the list and what it shows, like `1-settings.jpg`. A `:` becomes a `-`, like `2-block-events.jpg` |
| `caption` | The text that says what the picture shows |
| `shows` | What the picture shows: `settings` for the app's settings, `page` for its own page in the editor, or `block:` and a block's name, like `block:events` |
| `values` | Made-up values for the settings in the picture |

For example, an events app with two screenshots:

```json
{
  "screenshot": [
    {
      "contentUrl": "1-settings.jpg",
      "caption": "Choose how many events to show",
      "shows": "settings",
      "values": { "numberOfEvents": 3 }
    },
    {
      "contentUrl": "2-block-events.jpg",
      "caption": "Your next events on a page",
      "shows": "block:events"
    }
  ]
}
```

### Fields for connectors

An app with any of these reaches outside the site, so it's a [connector](permissions.md#roles):

| Field | Value |
| :--- | :--- |
| `hosts` | Every host its server code may call through [`gateway.api.fetch`](../gateway/api.md#the-api-contract). A call to any other host returns `denied` |
| `csp` | The hosts a visitor's browser needs, listed by what each is for. See [Hosts for the browser](#hosts-for-the-browser) |
| `mcp` | The service's MCP server, how the site owner connects to it, and the tools the app may call. See [An MCP server](#an-mcp-server) |
| `receives` | The calls it takes from outside, and how each sender proves who it is. See [Calls in](../gateway/incoming.md#calls-in) |

#### Hosts for the browser

A page's Content Security Policy is the list of hosts the browser may use on that page, and it stops everything from any other host. Your app adds to that list with `csp`, which has six names:

| Name | What the browser may do with the host |
| :--- | :--- |
| `script` | Run its scripts |
| `style` | Use its style sheets |
| `img` | Show its images |
| `connect` | Send data to it and get data from it |
| `frame` | Show its pages in a frame on your page |
| `form` | Send a form to it |

List only the names your app needs. For example, an app that shows a Calendly booking calendar needs three:

```json
{
  "csp": {
    "script": ["https://assets.calendly.com"],
    "style": ["https://assets.calendly.com"],
    "frame": ["https://calendly.com"]
  }
}
```

#### An MCP server

An MCP server is how a service lets other software use it, through a list of named tools. When a service has one, your app can call its tools with [`mcp.call`](../gateway/incoming.md#what-the-code-gets). `mcp` has three parts, and all are required:

| Part | Value |
| :--- | :--- |
| `server` | The server's address, which starts with `https://` |
| `auth` | How the site owner connects, on the app's page in the editor. `oauth`: they sign in at the service. `token`: they paste a token from the service, and `settings` needs a field named `token` with `secret: true`. `none`: the server needs no sign-in |
| `tools` | The names of the tools the app may call, at least one. A call to any other tool is refused |

For example, a Calendly app that gets a list of the site owner's event types:

```json
{
  "mcp": {
    "server": "https://mcp.calendly.com",
    "auth": "oauth",
    "tools": ["event_types-list_event_types"]
  }
}
```

### Fields for providers

Each of these fields connects the site to a service, for an app with the job in the table. It needs no code, and it makes the app a connector:

| Field | For the job | Value |
| :--- | :--- | :--- |
| `emailSender` | `email-sender` | How the site sends email: its hosts, authentication, and one request. See [An email sender](../gateway/email.md#an-email-sender) |
| `backupDestination` | `backup-destination` | Where backups go: its protocol, hosts, authentication, and requests. See [A backup destination](../gateway/backup.md#a-backup-destination) |

## Checks and language

- **Unknown fields:** a field that isn't on this page fails the check
- **Language:** the app's texts are in English, in its own language file

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
