# Install an app

You install an app from the Appstore or write it in your site's code, and you can remove it and bring it back

- **Where it comes from:** you install an app from the store, or write it in the site's own `src/apps/<id>/` folder
- **The list:** `src/data/apps.json` lists the installed apps by folder and the ones that are turned off, and each has an install record in the database with its id. A new site has the four preinstalled apps, `{ "installed": ["blog", "redirects", "link-checker", "cookie-banner"] }`, and a site that also has Events, turned off, adds `"events"` to `installed` and `"off": ["events"]`
- **Preinstalled:** every new site has the [Blog](preinstalled/blog.md), [Redirects](preinstalled/redirects.md), [Link checker](preinstalled/link-checker.md), and [Cookie banner](preinstalled/cookie-banner.md) apps. Like every app, each can be replaced or removed. What they build on is [core](overview.md#core-and-apps)
- **Any site:** an app works on a new, empty site made from the starter, and never depends on one site's content
- **Saving:** an app saves its content through the gateway's storage contract, like the editor. See [Saving](../develop/data.md#saving)
- **Installing:** a person with the `apps` permission installs an app from the Appstore in the editor. An app is code, so installing it adds its folder to the site's code and deploys the site again through the [deploy contract](../gateway/deploy.md#the-deploy-contract). Then [setup](../develop/data.md#setup) adds the app's settings row and any rows with fixed `@id`s that the app needs
- **Removing:** archives the app. Its code is left out of the next build and the site deploys again, and its settings, content, and install record stay as archived. Its blocks on pages, copies of its templates, and layouts with items are marked archived and skipped, so no page breaks. Installing the app again, or **Restore**, removes the marks and everything returns in place. After 30 days the archive deletes it for good, as [Archive and delete](../develop/data-model.md#archive-and-delete) says
- **Links first:** links to the app's pages must be handled before it's archived. The archive dialog lists every link and every use, and each is a link into the editor on that page with that item selected. The app's page in the editor lists the same, and so does the MCP server
- **Needed by another app:** an app that another installed app lists in `requires` can't be archived until that app is archived or removed. This is Morpheme's choice, because the other app can't work without it

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
