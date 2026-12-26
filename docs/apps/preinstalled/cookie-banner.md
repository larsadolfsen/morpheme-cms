# Cookie banner

The Cookie banner app asks visitors about cookies and shows the site's list of cookies, and every new site has it installed, though you can remove it

```json
{
  "name": "Cookie banner",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "cookie",
  "description": "Asks visitors about cookies and lists the site's cookies.",
  "role": "plugin",
  "job": "cookie-banner"
}
```

## What it adds

- **The banner:** asks the visitor about every cookie that installed apps list in their `cookies`, also one the site doesn't set right now, because its setting is empty or its app is turned off. It asks about no other cookie. It's the surface of a [dialog](../../components/dialog/overview.md), but it doesn't block the page. It has two equal answers, and the cookie categories under **Advanced**
- **The cookie list:** shows every installed app's `cookies`, with the setting that turns each one on. The app only shows it: the list itself and each visitor's consent are [core](../overview.md#core-and-apps)
- **The cookie policy:** two blocks show the same list on any page, so the policy page is never out of date: the [Cookie list block](../../develop/blocks/cookie-list/overview.md), and a [data table](../../components/table/overview.md) block with `source` set to `site:cookies`. See [Sources that read the page or the site](../../develop/blocks.md#sources-that-read-the-page-or-the-site)
- **Cookie settings:** a button in the footer that opens the banner again. It shows only when there's something to ask
- **Consent:** saves each visitor's answer through the core, as an `AgreeAction`. See [Data model](../../data/overview.md)

## What it doesn't do

It doesn't look for cookies. The list holds the cookies apps list in their `cookies`, and the ones you add.

Some cookies aren't listed by any app, like those a script from another site sets. A cookie scanner finds them. It's a separate app, with the job `cookie-scanner`, and it shows only the cookies the site sets right now. The core keeps room for what a scanner finds: those cookies are added to the same list, but the banner doesn't ask about them, or about the ones you add.

## Replace it

The app's job is `cookie-banner`, and one app does it at a time. It's optional, because cookie rules depend on where a site and its visitors are.

Another cookie banner reads the same `cookies` of each app, and saves consent as the same `AgreeAction`. Earlier answers stay valid.

## Read more

- [Apps](../overview.md), for an app's `cookies` and how an app is replaced
- [Dialog](../../components/dialog/overview.md), for the banner's surface

## What's missing

None.

## Open questions

None.
