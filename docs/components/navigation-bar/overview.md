# Navigation bar

A navigation bar holds a few destinations at the bottom of a small screen

- Three to five destinations, each with an icon and a label
- On a narrow screen, it takes the place of the [navigation rail](../navigation-rail/overview.md): always in the editor, and on the site when `mobileNavigation` is `bar`
- A screen shows either a navigation bar or a navigation rail, never both

## Names and values

It shows the main menu, the `menu` global, whose names are on the [navigation rail](../navigation-rail/overview.md#names-and-values) page. The site setting that chooses it:

| Name | Value | Source |
| :--- | :--- | :--- |
| `mobileNavigation` | On the `WebSite`: `rail`, the default, or `bar` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-bar` |
| Tokens | `--mo-comp-nav-bar-*`, `--mo-comp-nav-bar-item-vertical-*` |

## Example

The HTML of a navigation bar with three destinations:

```html
<nav class="mo-navigation-bar" aria-label="Editor">
  <a class="mo-navigation-bar__item" href="/editor/pages/" aria-current="page"><span class="mo-icon" aria-hidden="true">article</span>Pages</a>
  <a class="mo-navigation-bar__item" href="/editor/posts/"><span class="mo-icon" aria-hidden="true">edit</span>Posts</a>
  <a class="mo-navigation-bar__item" href="/editor/media/"><span class="mo-icon" aria-hidden="true">image</span>Media</a>
</nav>
```

## Where Morpheme uses it

- **Site:** When the site setting `mobileNavigation` is `bar`, a navigation bar at the bottom of a narrow screen shows the main menu's items, each with its `icon` and `name`. Their sub-pages aren't in the bar. The menu button in the [app bar](../app-bar/overview.md) is hidden.
- **Editor:** On a narrow screen, a navigation bar holds the editor's main navigation in place of the [navigation rail](../navigation-rail/overview.md).

## Markup

A navigation bar is a `nav` element with a link for each destination. The open destination has `aria-current`, a filled icon, and a bold label:

```html
<a class="mo-navigation-bar__item" href="/editor/media/">
  <span class="mo-icon" aria-hidden="true">image</span>Media
</a>
```

## Tokens

To change the navigation bar in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.nav-bar.json` and `docs/m3-tokens/md.comp.nav-bar.item.vertical.json`.

```css
:root {
  --mo-comp-nav-bar-item-active-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-nav-bar-item-inactive-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-nav-bar-item-inactive-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-nav-bar-item-inactive-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-nav-bar-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-nav-bar-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-nav-bar-item-active-indicator-color: var(--mo-sys-color-secondary-container);
  --mo-comp-nav-bar-item-active-label-text-color: var(--mo-sys-color-secondary);
  --mo-comp-nav-bar-item-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-bar-item-active-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-bar-item-between-space: var(--mo-sys-measurement-space0);
  --mo-comp-nav-bar-item-active-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-nav-bar-item-active-indicator-icon-label-space: 4px;
  --mo-comp-nav-bar-item-icon-size: 24px;
  --mo-comp-nav-bar-container-height: 64px;
  --mo-comp-nav-bar-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-bar-item-vertical-label-text-font: var(--mo-sys-typescale-label-medium);
  --mo-comp-nav-bar-item-vertical-active-indicator-height: 32px;
  --mo-comp-nav-bar-item-vertical-active-indicator-width: 56px;
  --mo-comp-nav-bar-item-vertical-container-between-space: var(--mo-sys-measurement-space75);
  --mo-comp-nav-bar-item-vertical-active-indicator-icon-label-space: var(--mo-sys-measurement-space50);
}
```

## Accessibility

- The bar is a `navigation` landmark with a name.
- Tab moves between destinations, and Enter opens one.
- Labels stay whole at up to twice the text size, and the bar grows taller to fit them.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-bar/overview), [Specs](https://m3.material.io/components/navigation-bar/specs), [Guidelines](https://m3.material.io/components/navigation-bar/guidelines), and [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) of navigation bars in Material 3

## What's missing

None.

## Open questions

- What does the site show when `mobileNavigation` is `bar` but the main menu has fewer than three or more than five items: the modal navigation rail, or an error in the editor?
- How does a visitor reach an item's sub-pages from the bar?
