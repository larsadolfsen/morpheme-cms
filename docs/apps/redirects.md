# Redirects

The Redirects app shows a site's old addresses and where they lead, and every new site has it installed, though you can remove it

```json
{
  "name": "Redirects",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "signpost",
  "description": "Shows old addresses and where they lead.",
  "role": "plugin",
  "job": "redirects"
}
```

## What it adds

- **Its page in the editor:** every old address and the page it leads to, with a search
- **Add and remove:** you add an old address to a page, or hand it to another page
- **Data:** it reads and saves the pages' `previousUrls`, so it stores nothing of its own. See [Data model](../foundations/data-model.md)

The redirect itself is Morpheme's: a page keeps its old addresses in `previousUrls` whether this app is installed or not, and the site redirects them.

## Replace it

The job is `redirects`, and one app does it at a time. Another redirects app reads and saves the same `previousUrls`, so no redirect is lost when you switch. Without any redirects app, old addresses still redirect, because that's [core](../develop/apps.md#core-and-apps).

## Read more

- [Apps](../develop/apps.md), for how an app is built, installed, and replaced
- [Data model](../foundations/data-model.md), for `previousUrls`

## What's missing

None.

## Open questions

None.
