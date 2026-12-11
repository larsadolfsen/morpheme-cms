# Accessibility

The base theme meets WCAG 2.2 AA, and every other theme shows an accessibility rating on its theme page.

```html
<img src="/media/pro.webp" alt="The Pro plan's dashboard on a laptop.">
```

## The base theme

The base theme, `material`, meets WCAG 2.2 level AA on every component and in every color scheme:

- Text and controls meet the contrast minimums.
- Every control works with a keyboard and shows a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels.
- Every page has one `h1`, landmarks and a skip link.

## Other themes

Every other theme gets an accessibility rating, shown on its theme page. The rating says which WCAG 2.2 AA criteria the theme meets with Morpheme's components.

## Writers

- An image's alt text is the `description` in its media record. An image without one is decorative. See [Data](../develop/data.md).
- Headings follow their order: an `h3` comes after an `h2`.

## Read more

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/): the success criteria behind level AA, such as Target Size (Minimum).
- [Themes](../develop/themes.md): how a theme gets its accessibility rating.
- [CLI](../develop/cli.md): the `morpheme accessibility` command.
