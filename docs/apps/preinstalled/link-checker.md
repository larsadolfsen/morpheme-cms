# Link checker

The Link checker app shows the links between a site's pages and the ones that are broken, and every new site has it installed, though you can remove it

```json
{
  "name": "Link checker",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "link",
  "description": "Shows the links between pages and the broken ones.",
  "role": "plugin",
  "job": "link-checker"
}
```

## What it adds

- **Its page in the editor:** for each page, the pages that link to it, and every link that leads nowhere
- **Data:** it reads the published pages and their links, and stores nothing of its own
- **Content checks:** it fills in the `brokenLink` check, so an assistant finds broken links with the MCP server's `check_content`. See [Content checks](../../develop/content-checks.md)

## Replace it

The job is `link-checker`, and one app does it at a time. A link checker keeps no content, so switching to another loses nothing.

## Read more

- [Apps](../overview.md), for how an app is built, installed, and replaced
- [Content checks](../../develop/content-checks.md), for the checks an assistant can run, broken links included

## What's missing

None.

## Open questions

None.
