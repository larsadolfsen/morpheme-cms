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
- **Forced colors:** every component keeps its edges, icons, and focus rings. See [Forced colors](#forced-colors)

## Forced colors

In forced colors, like Windows high contrast, the browser replaces a page's colors with the person's own system colors. Every component keeps working then, and a theme or an app that extends one keeps these rules:

- **Edges:** a component whose edge is a color difference, like a filled card or a text field, has a border or an outline that the system colors draw. Never rely on a background or a shadow alone to show where a component ends
- **Icons:** an icon draws with `currentColor`, so it takes the system text color. Don't leave `forced-color-adjust: none` on an icon or an image that carries meaning
- **Focus rings:** a focus ring is an `outline`, drawn in `Highlight`. Never remove it with `outline: none`, and a transparent outline stays transparent only outside forced colors
- **States:** a selected, checked, or error state shows with more than color: an icon, a check, a thicker edge, or text, and `Highlight` or `SelectedItem` marks the selected one
- **Disabled:** a disabled component uses `GrayText`
- **Meaning in images:** a background image never carries meaning, because forced colors may hide it. Text that matters is text, and an image that matters is an `img` with `alt`

Each component's Accessibility tab says what it keeps where it matters.

## Other themes

Every other theme gets an accessibility rating, which shows on its theme page. The rating lists the WCAG 2.2 AA criteria the theme meets with Morpheme's components.

## Writers

- **Alt text:** an image's alt text is its `description`. The media record holds the default, which is copied to each new use of the image. You can change it there, because alt text describes what the image is for where it appears
- **Decorative images:** an image that only decorates is marked `decorative`, a setting on its media record that is copied to each new use. The site then writes `alt=""`, which screen readers skip
- **Missing alt text:** an image that isn't `decorative` and has no `description` also gets `alt=""`, and the site check reports it. See [Every image is an ImageObject](../develop/media.md#every-image-is-an-imageobject)
- **Headings:** keep headings in order, so an `h3` comes after an `h2`

## Read more

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for the success criteria behind level AA, such as Target Size (Minimum)
- [Themes](../develop/themes.md), for how a theme gets its accessibility rating
- [CLI](../develop/cli.md), for the `morpheme accessibility` command
- [Media](../develop/media.md#every-image-is-an-imageobject), for an image's `description` and `decorative`

## What's missing

- A check that turns on `forced-colors: active` and compares every component's edges and focus rings
- The forced-colors line on the Accessibility tab of the components not listed yet

## Open questions

None.
