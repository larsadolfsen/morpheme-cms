# FAB menu

The markup, classes, and tokens of a FAB menu, and how to use and extend them in an app or a theme

## Example

The HTML of a FAB menu that makes a page or a post:

```html
<div class="mo-fab-menu mo-fab-menu--primary">
  <button type="button" class="mo-fab mo-fab--primary-container" aria-expanded="false" aria-controls="create" aria-label="New">
    <svg aria-hidden="true">…</svg>
  </button>
  <ul id="create" class="mo-fab-menu__list" hidden>
    <li><a class="mo-fab-menu__item" href="/editor/new/page/"><svg aria-hidden="true">…</svg>Page</a></li>
    <li><a class="mo-fab-menu__item" href="/editor/new/post/"><svg aria-hidden="true">…</svg>Post</a></li>
  </ul>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-fab-menu` |
| Tokens | `--mo-comp-fab-menu-*`, `--mo-comp-fab-menu-primary-container-*`, `--mo-comp-fab-menu-primary-close-button-*` |

## Markup

The FAB is a `button` with `aria-expanded`. Its items are links or buttons in a list. When the menu is open, the FAB becomes its close button:

```html
<button type="button" class="mo-fab mo-fab--primary" aria-expanded="true" aria-controls="create" aria-label="Close menu">
  <svg aria-hidden="true">…</svg>
</button>
```

## Tokens

To change the FAB menu in its primary colors in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token sets `md.comp.fab-menu`, `md.comp.fab-menu.primary-container` and `md.comp.fab-menu.primary.close-button`.

```css
:root {
  --mo-comp-fab-menu-close-button-container-height: 56px;
  --mo-comp-fab-menu-close-button-container-width: 56px;
  --mo-comp-fab-menu-close-button-icon-size: 20px;
  --mo-comp-fab-menu-close-button-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-close-button-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-fab-menu-close-button-between-space: var(--mo-sys-measurement-space100);
  --mo-comp-fab-menu-menu-item-container-height: 56px;
  --mo-comp-fab-menu-menu-item-label-text: var(--mo-sys-typescale-title-medium);
  --mo-comp-fab-menu-menu-item-icon-size: 24px;
  --mo-comp-fab-menu-menu-item-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-fab-menu-menu-item-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-fab-menu-menu-item-leading-space: var(--mo-sys-measurement-space300);
  --mo-comp-fab-menu-menu-item-icon-label-space: var(--mo-sys-measurement-space100);
  --mo-comp-fab-menu-menu-item-trailing-space: var(--mo-sys-measurement-space300);
  --mo-comp-fab-menu-menu-item-between-space: var(--mo-sys-measurement-space50);
  --mo-comp-fab-menu-primary-container-list-item-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-fab-menu-primary-container-list-item-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-hovered-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-fab-menu-primary-container-list-item-hovered-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-fab-menu-primary-container-list-item-hovered-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-hovered-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-focused-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-container-list-item-focused-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-fab-menu-primary-container-list-item-focused-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-focused-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-pressed-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-container-list-item-pressed-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-fab-menu-primary-container-list-item-pressed-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-pressed-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-close-button-container-color: var(--mo-sys-color-primary);
  --mo-comp-fab-menu-primary-close-button-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-fab-menu-primary-close-button-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-hovered-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-fab-menu-primary-close-button-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-fab-menu-primary-close-button-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-focused-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-close-button-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-fab-menu-primary-close-button-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-pressed-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-close-button-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-fab-menu-primary-close-button-pressed-icon-color: var(--mo-sys-color-on-primary);
}
```

## Use a FAB menu in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the action button's actions. See [Extended FAB data](../extended-fab/data.md)
2. Render a [FAB](../fab/code.md) with `aria-expanded` and `aria-controls` that names the list
3. Render the list with one item for each action, as a link for an address, or as a `button` for a promotion, as a [button](../button/code.md#markup) does
4. Keep the list hidden until the FAB opens it, and make the FAB the close button while it is open

## Use a FAB menu in a theme

A theme changes a FAB menu by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the FAB menu, from its token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-fab-menu-primary-container-list-item-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-fab-menu-primary-container-list-item-icon-color: var(--mo-sys-color-on-tertiary-container);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/fab-menu/specs) of FAB menus in Material 3

## What's missing

None.

## Open questions

None.
