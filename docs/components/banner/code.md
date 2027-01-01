# Banner

The markup, classes, and tokens of a banner, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-banner` |

## Markup

The banner is a `section` named "Notice":

```html
<section class="mo-banner" aria-label="Notice">
  <svg aria-hidden="true">…</svg>
  <p class="mo-banner__text">We're closed on 24 December.</p>
  <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Close" command="--close" commandfor="n4c8"><svg aria-hidden="true">…</svg></button>
</section>
```

The close button's `commandfor` is the promotion's `@id`, which is the `id` of the element Morpheme puts around the banner. Morpheme closes the banner on `--close`, so your block needs no script.

The banner is built from Material 3 parts: a surface in the secondary container color, its text in on-secondary-container, body-medium type, and an icon.

A banner with a `containerColor` takes that color and its content color from [Color pairs](../../data/entries-and-item-types.md#color-pairs). In a React component, pass `containerColor` to the banner. It sets `data-container-color` on the `section`, and the banner's styles take the colors from it.

With a button, a [text button](../button/text.md) comes after the text. Without a `containerColor`, its label is in on-secondary-container too:

```html
<section class="mo-banner" aria-label="Notice">
  <svg aria-hidden="true">…</svg>
  <p class="mo-banner__text">20% off everything until Sunday.</p>
  <a class="mo-button mo-button--text" href="/shop/">Shop now</a>
  <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Close" command="--close" commandfor="n7d3"><svg aria-hidden="true">…</svg></button>
</section>
```

## Use the banner in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

For a promotion, make a promotion block that names `Banner`. Morpheme decides when and where it shows, and your block draws the banner. See [Promotions from an app](../../apps/promotions.md).

1. Render a `section` with `mo-banner` and `aria-label="Notice"`
2. Put the text in a `p` with `mo-banner__text`, after a decorative icon
3. Put the button after the text, when there is one, and the close button last

## Use the banner in a theme

A theme changes the banner by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the colors the banner reads. It has no tokens of its own, so it follows the system tokens
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-sys-color-secondary-container: #e8def8;
  --mo-sys-color-on-secondary-container: #1d192b;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## What's missing

None.

## Open questions

None.
