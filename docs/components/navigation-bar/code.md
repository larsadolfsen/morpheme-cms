# Navigation bar

The markup, classes, and tokens of a navigation bar, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-nav-bar` |
| Item classes | `mo-nav-bar__item`, with `mo-nav-bar__indicator`, `mo-nav-bar__icon`, and `mo-nav-bar__label` inside it, and `mo-nav-bar__badge` on a badge |
| Variant classes | Vertical navigation items: `mo-nav-bar--vertical`, the default<br>Horizontal navigation items: `mo-nav-bar--horizontal` |
| Tokens | `--mo-comp-nav-bar-*`, `--mo-comp-nav-bar-item-*`, `--mo-comp-nav-bar-item-vertical-*`, `--mo-comp-nav-bar-item-horizontal-*` |

## Markup

A navigation bar is a `nav` element, and each destination is a link. The open one has `aria-current="page"`:

```html
<a class="mo-nav-bar__item" href="/cart/" aria-current="page">
  <span class="mo-nav-bar__indicator">
    <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg></span>
    <span class="mo-nav-bar__label">Cart</span>
  </span>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a navigation bar in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the `SiteNavigationElement` the bar shows. See [Data](data.md)
2. Render a `nav` with `mo-nav-bar`, named by its `name`, at the bottom of the window across its full width
3. Render each item as an `a` with `mo-nav-bar__item`, its icon with `mo-nav-bar__icon`, and its label with `mo-nav-bar__label`, and `aria-current="page"` on the open page
4. Add `mo-nav-bar--horizontal` from a medium window up. A compact window keeps `mo-nav-bar--vertical`
5. Show it only on a compact or medium window. From an expanded window up, draw a [navigation rail](../navigation-rail/code.md) instead
6. Put a [badge](../badge/code.md) with `mo-nav-bar__badge` on an icon that has news

## Use a navigation bar in a theme

A theme changes a navigation bar by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the bar, from the variant page's token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-nav-bar-container-color: var(--mo-sys-color-surface-container-high);
}
```

## Build a block on the navigation bar

A shop app adds a Cart destination with a count. Its `blocks/shop-bar/` reads the bar's items and draws the bar with the theme's classes:

```html
<nav class="mo-nav-bar mo-nav-bar--vertical" aria-label="Shop">
  <a class="mo-nav-bar__item" href="/shop/" aria-current="page">
    <span class="mo-nav-bar__indicator">
      <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg></span>
      <span class="mo-nav-bar__label">Home</span>
    </span>
  </a>
  <a class="mo-nav-bar__item" href="/cart/">
    <span class="mo-nav-bar__indicator">
      <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg><span class="mo-badge mo-nav-bar__badge">3</span></span>
      <span class="mo-nav-bar__label">Cart, 3 items</span>
    </span>
  </a>
</nav>
```

- **Keep:** the `nav` name, `aria-current`, a label on every destination, and three to five destinations. See [Accessibility](accessibility.md)
- **Don't add:** a sixth destination, a scrolling bar, or swipe between destinations

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-bar/specs) of navigation bars in Material 3

## What's missing

None.

## Open questions

None.
