# Accessibility

The base theme meets WCAG 2.2 AA, and every other theme shows an accessibility rating on its theme page.

```html
<img src="/media/pro.webp" alt="The Pro plan's dashboard on a laptop.">
```

## The base theme

The base theme meets WCAG 2.2 level AA on every component and in every color scheme:

- Text and controls meet the contrast minimums.
- Every control works with a keyboard and shows a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels.
- Every page has one `h1`, landmarks and a skip link.

## Other themes

Every other theme gets an accessibility rating, shown on its theme page. The rating says which WCAG 2.2 AA criteria the theme meets with Morpheme's components.

## Writers

- An image's alt text is its `description`. The media record holds the default, and each use of the image can have its own, because alt text describes the image's purpose where it is.
- An image that only decorates is marked `decorative`, a setting on its media record that each use can change. The site then writes `alt=""`, which screen readers skip.
- An image that isn't `decorative` and has no `description` also gets `alt=""`, and the site check reports it. See [Every image is an ImageObject](media.md#every-image-is-an-imageobject).
- Headings follow their order: an `h3` comes after an `h2`.

## Read more

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/): the success criteria behind level AA, such as Target Size (Minimum).
- [Themes](../develop/themes.md): how a theme gets its accessibility rating.
- [CLI](../develop/cli.md): the `morpheme accessibility` command.
- [Data model](media.md#every-image-is-an-imageobject): an image's `description` and `decorative`.

## Notes

- The base theme's id in the code is `saturn` (`starter/src/data/theme.json`, `src/themes.ts`), and its name is Material (`theme/theme.json`). `BASE_THEME` in `lib/accessibility.mjs` is still `null`, so the checks don't yet treat it as the base theme.
- Today a post's featured image stores its alt text in `imageAlt` and the setting in `imageDecorative` (`site/content.config.ts`), not in a media record.
