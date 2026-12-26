# Install an app

You install an app from the Appstore or write it in your site's code, and you can remove it and bring it back

A new site's `src/data/apps.json`, which lists its four preinstalled apps:

```json
{ "installed": ["blog", "redirects", "link-checker", "cookie-banner"] }
```

## Where apps come from

- **The Appstore or your own code:** you install an app from the store, or write it in the site's own `src/apps/<app>/` folder
- **Preinstalled:** every new site has the [Blog](preinstalled/blog.md), [Redirects](preinstalled/redirects.md), [Link checker](preinstalled/link-checker.md), and [Cookie banner](preinstalled/cookie-banner.md) apps. You can replace or remove each of them, like every app. What they build on is [core](overview.md#core-and-apps)
- **Any site:** an app works on a new, empty site made from the starter. It never depends on one site's content

## The list of apps

`src/data/apps.json` lists the installed apps by folder, and the ones that are turned off. A site that also has Events, turned off, adds `"events"` to `installed`, and `"off": ["events"]`.

Each app also has an install record in the database. Its `@id` is the [app's ID](overview.md#the-apps-id).

## Install

A person with the `apps` permission installs an app from the Appstore in the editor. An app is code, so this happens:

1. The app's folder is added to the site's code
2. The site is deployed again, through the [deploy contract](../gateway/deploy.md#the-deploy-contract)
3. [Setup](../data/overview.md#setup) adds the app's settings row, and any rows with fixed `@id`s that the app needs

An installed app saves its content through the gateway's storage contract, like the editor does. See [Saving](../data/reading-and-saving.md#saving).

If a new version of an app uses another server, you sign in again.

## Remove

Removing an app archives it, so you can bring it back:

- **Its code:** left out of the next build, and the site deploys again
- **Its data:** its settings, content, and install record stay, as archived. **Delete data** on the app's page in the editor deletes the settings at once
- **Its keys and sign-ins:** what it saved to reach outside services stays too, encrypted, and no other app gets it. **Delete keys** on the app's page in the editor deletes them at once
- **On your pages:** its blocks, the copies of its templates, and its layouts with items are marked archived and skipped, so no page breaks
- **Bring it back:** install the app again, or choose **Restore**. The marks are removed, and everything returns in place
- **After 30 days:** the archive deletes it for good. See [Archive and delete](../data/archive-and-delete.md)

Two things can stop you from archiving an app:

- **Links to its pages:** you must handle them before the app is archived. The archive dialog lists every link and every use. Each one is a link that opens the editor on that page, with that item selected. The app's page in the editor shows the same list, and so does the MCP server
- **Another app needs it:** an app that another installed app lists in `requires` can't be archived until that other app is archived or removed. This is Morpheme's choice, because the other app can't work without it

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
