# Accessibility

The base theme meets WCAG 2.2 AA, and every other theme shows an accessibility rating on its theme page

```html
<img src="/media/pro.webp" alt="The Pro plan's dashboard on a laptop.">
```

## The base theme

The base theme meets WCAG 2.2 level AA on every component and in every color scheme:

- **Contrast:** text and controls meet the contrast minimums
- **Keyboard:** every control works with a keyboard and shows a visible focus indicator
- **Targets:** each target is at least 24 by 24 CSS pixels
- **Structure:** every page has one `h1`, landmarks, and a skip link

## Other themes

Every other theme gets an accessibility rating, which shows on its theme page. The rating lists the WCAG 2.2 AA criteria the theme meets with Morpheme's components.

## Writers

- **Alt text:** an image's alt text is its `description`. The media record holds the default, and each use of the image can have its own, because alt text describes what the image is for where it appears
- **Decorative images:** an image that only decorates is marked `decorative`, a setting on its media record that each use can change. The site then writes `alt=""`, which screen readers skip
- **Missing alt text:** an image that isn't `decorative` and has no `description` also gets `alt=""`, and the site check reports it. See [Every image is an ImageObject](media.md#every-image-is-an-imageobject)
- **Headings:** keep headings in order, so an `h3` comes after an `h2`

## Read more

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for the success criteria behind level AA, such as Target Size (Minimum)
- [Themes](../develop/themes.md), for how a theme gets its accessibility rating
- [CLI](../develop/cli.md), for the `morpheme accessibility` command
- [Media](media.md#every-image-is-an-imageobject), for an image's `description` and `decorative`

## What's missing

None.

## Open questions

None.
