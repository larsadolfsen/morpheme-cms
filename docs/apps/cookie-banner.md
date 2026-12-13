# Cookie banner

The Cookie banner app asks visitors about cookies and keeps the site's list of cookies, and every site has it, because it's required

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

- **The banner:** a [dialog](../components/dialog/overview.md)'s surface that doesn't block the page, with two equal answers and the cookie categories under **Advanced**
- **The cookie list:** every installed app's `cookies`, with the setting that turns each on
- **Cookie settings:** the footer's button that opens the banner again, shown only when there's something to ask
- **Consent:** each visitor's answer, saved as an `AgreeAction`. See [Data model](../foundations/data-model.md)

## Replace it

The job is `cookie-banner`, and it's required: a site always has an app doing it.

The app can't be removed. When another app does its job, this one is turned off, and when that app fails or is removed, it takes over again. Another cookie banner reads the same `cookies` of each app and saves consent as the same `AgreeAction`, so earlier answers stay valid.

## Read more

- [Apps](../develop/apps.md), for an app's `cookies` and how an app is replaced
- [Dialog](../components/dialog/overview.md), for the banner's surface

## What's missing

None.

## Open questions

None.
