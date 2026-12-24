# Site title block

What the Site title block's markup guarantees for people who use a screen reader or a keyboard

## Guarantees

- **Link:** the logo, the name, and the subtitle are one native link to the home page
- **Name:** the link is named by the site's name, from the text or, with the name switched off, from the logo's `alt`, followed by the subtitle
- **Logo:** beside the name, the logo has an empty `alt`, so the name is read once

## Keep it when you extend it

1. Keep the link's accessible name when you switch parts off
2. Give a logo that stands alone the site's name as `alt`

```html
<a class="mo-app-bar__headline mo-row" href="/">
  <img class="mo-keep" src="/media/logo.svg" alt="Harbor Café" width="32" height="32">
</a>
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one

## What's missing

None.

## Open questions

None.
