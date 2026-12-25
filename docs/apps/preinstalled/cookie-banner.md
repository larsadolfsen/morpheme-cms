# Cookie banner

The Cookie banner app asks visitors about cookies and keeps the site's list of cookies, and every new site has it installed, though you can remove it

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

- **The banner:** a [dialog](../../components/dialog/overview.md)'s surface that doesn't block the page, with two equal answers and the cookie categories under **Advanced**
- **The cookie list:** shows every installed app's `cookies`, with the setting that turns each on. The list itself, and each visitor's consent, are [core](../overview.md#core-and-apps)
- **The cookie policy:** the [Cookie list block](../../develop/blocks/cookie-list/overview.md), or a [data table](../../components/table/overview.md) block with `source` set to `site:cookies`, shows the same list on any page, so the policy page is never out of date. See [Sources that read the page or the site](../../develop/blocks.md#sources-that-read-the-page-or-the-site)
- **Cookie settings:** the footer's button that opens the banner again, shown only when there's something to ask
- **Consent:** saves each visitor's answer through the core, as an `AgreeAction`. See [Data model](../../develop/data-model.md)

## What it doesn't do

It finds no cookies of its own: the list holds the cookies apps list in their `cookies`, and the ones you add. Finding cookies no app listed, like those a script from another site sets, is a cookie scanner's job, a separate app with the job `cookie-scanner`. The core keeps room for what a scanner finds: it adds those cookies to the same list, so the banner asks about them too.

## Replace it

The job is `cookie-banner`, and one app does it at a time. It's optional, because cookie rules depend on where a site and its visitors are. Another cookie banner reads the same `cookies` of each app and saves consent as the same `AgreeAction`, so earlier answers stay valid.

## Read more

- [Apps](../overview.md), for an app's `cookies` and how an app is replaced
- [Dialog](../../components/dialog/overview.md), for the banner's surface

## What's missing

None.

## Open questions

None.
