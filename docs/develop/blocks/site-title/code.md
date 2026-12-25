# Site title block

The markup, classes, and tokens of the Site title block, and how to use and extend it in an app or a theme

## Names

| Name | Value |
| :--- | :--- |
| Block row | A `WebPageElement` with `componentType: SiteTitle` |
| Markup | A link to the home page, in `mo-app-bar__headline`. With a subtitle, the name and `mo-app-bar__subtitle` are stacked beside the logo, inside the link |
| Tokens | The app bar's title and subtitle tokens. See the variant pages of the [app bar](../../../components/app-bar/overview.md#variants) |

## Markup

```html
<a class="mo-app-bar__headline mo-row" href="/">
  <img class="mo-keep" src="/media/logo.svg" alt="" width="32" height="32">
  <div class="mo-truncate">Harbor Café</div>
</a>
```

With a subtitle:

```html
<a class="mo-app-bar__headline mo-row" href="/">
  <img class="mo-keep" src="/media/logo.svg" alt="" width="32" height="32">
  <div class="mo-fill">
    <div class="mo-truncate">Harbor Café</div>
    <div class="mo-app-bar__subtitle">Coffee by the water</div>
  </div>
</a>
```

With the name switched off, the logo's `alt` is the site's name. With the logo and the name both off, there's no link, only the subtitle in `mo-app-bar__headline-group`.

## Use it in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../../apps/overview.md#what-an-app-adds).

1. Read the site's `name` and `alternativeHeadline`, and the business's `logo`
2. Render a link to the home page with `mo-app-bar__headline`, and the subtitle inside it, under the name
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
