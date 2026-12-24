# Site title block

The markup, classes, and tokens of the Site title block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | A `WebPageElement` with `componentType: SiteTitle` |
| Markup | A link to the home page, in `mo-app-bar__headline`. With a subtitle, the link and `mo-app-bar__subtitle` are in `mo-app-bar__headline-group` |
| Tokens | The app bar's title and subtitle tokens. See the variant pages of the [app bar](../../../components/app-bar/overview.md#variants) |

## Markup

```html
<a class="mo-app-bar__headline mo-row" href="/">
  <img class="mo-keep" src="/media/logo.svg" alt="" width="32" height="32">
  <span class="mo-truncate">Harbor Café</span>
</a>
```

With a subtitle:

```html
<div class="mo-app-bar__headline-group">
  <a class="mo-app-bar__headline mo-row" href="/">
    <img class="mo-keep" src="/media/logo.svg" alt="" width="32" height="32">
    <span class="mo-truncate">Harbor Café</span>
  </a>
  <span class="mo-app-bar__subtitle">Coffee by the water</span>
</div>
```

With the name switched off, the logo's `alt` is the site's name. With the logo and the name both off, there's no link, only the subtitle.

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps.md#what-an-app-adds).

1. Read the site's `name` and `alternativeHeadline`, and the business's `logo`
2. Render a link to the home page with `mo-app-bar__headline`, and the subtitle outside it
3. Render each part whose switch isn't `false` and has a value

## Use it in a theme

A theme never styles a block. It sets the tokens of the app bar, and the block follows.

```css
:root {
  --mo-comp-app-bar-title-color: var(--mo-sys-color-primary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one

## What's missing

None.

## Open questions

None.
