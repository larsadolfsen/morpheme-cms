# Icon button

The markup, classes, and tokens of an icon button, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` |
| Variant classes | Standard icon button: `mo-icon-button--standard`<br>Filled icon button: `mo-icon-button--filled`<br>Tonal icon button: `mo-icon-button--tonal`<br>Outlined icon button: `mo-icon-button--outlined` |
| Tokens | `--mo-comp-icon-button-standard-*`, `--mo-comp-icon-button-filled-*`, `--mo-comp-icon-button-tonal-*`, `--mo-comp-icon-button-outlined-*` |

## Markup

An icon button is a `button` element, or an `a` element when it opens a page. Its name is in `aria-label`, because it has no visible label:

```html
<a class="mo-icon-button mo-icon-button--standard" href="https://www.linkedin.com/sharing/share-offsite/?url=…" aria-label="Share on LinkedIn">
  <svg aria-hidden="true">…</svg>
</a>
<button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Copy link">
  <svg aria-hidden="true">…</svg>
</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Use an icon button in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the entry's `icon`, `name`, `url`, and `componentType`. See [Data](data.md)
2. Render an `a` element when there's a `url`, and a `button` element when there isn't
3. Add `mo-icon-button`, the variant class that matches `componentType`, and the entry's `name` as `aria-label`
4. Draw the icon as an `svg` with `aria-hidden="true"`

## Use an icon button in a theme

A theme changes an icon button by setting the tokens of a variant. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from its page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-icon-button-filled-container-color: var(--mo-sys-color-tertiary);
  --mo-comp-icon-button-filled-icon-color: var(--mo-sys-color-on-tertiary);
}
```

## Build a block on the icon button

A new block can reuse the icon button's classes, so every theme styles it. A share block shows icon buttons that share the page.

1. Create the app's block folder, `src/apps/share/blocks/share/`
2. Store the block as an `ItemList`. Each entry is one icon button, with the share address in `url`:

```json
{
  "@type": "ItemList",
  "@id": "s4h1",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e6l2",
      "position": 1,
      "componentType": "StandardIconButton",
      "icon": "share",
      "item": { "@type": "Thing", "name": "Share on LinkedIn", "url": "https://www.linkedin.com/sharing/share-offsite/" }
    }
  ]
}
```

3. Render each entry with the icon button's classes:

```html
<h2 id="share">Share</h2>
<div role="group" aria-labelledby="share" class="mo-block-share">
  <a class="mo-icon-button mo-icon-button--standard" href="https://www.linkedin.com/sharing/share-offsite/" aria-label="Share on LinkedIn">
    <svg aria-hidden="true">…</svg>
  </a>
</div>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Apps](../../apps/overview.md), for what an app adds and how its code runs
- [Themes](../../develop/themes.md), for how a theme sets tokens
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/icon-buttons/specs) of icon buttons in Material 3

## What's missing

- The file names inside an app's `blocks/<type>/` folder, and how a block declares the layouts it may go on
- Which `componentType` an app's own block stores, when it isn't one of the components in [Blocks](../../develop/blocks.md#components)

## Open questions

None.
