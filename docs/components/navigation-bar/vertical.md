# Vertical navigation items

Vertical navigation items stack the icon over its label, and each destination is as wide as the others, across the bar

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-nav-bar` `mo-nav-bar--vertical` |
| Tokens | `--mo-comp-nav-bar-*`, `--mo-comp-nav-bar-item-*`, `--mo-comp-nav-bar-item-vertical-*` |

## Example

The HTML of vertical navigation items:

```html
<nav class="mo-nav-bar mo-nav-bar--vertical" aria-label="Shop">
  <a class="mo-nav-bar__item" href="/shop/" aria-current="page">
    <span class="mo-nav-bar__indicator">
      <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg></span>
      <span class="mo-nav-bar__label">Home</span>
    </span>
  </a>
  <a class="mo-nav-bar__item" href="/search/">
    <span class="mo-nav-bar__indicator">
      <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg></span>
      <span class="mo-nav-bar__label">Search</span>
    </span>
  </a>
</nav>
```

## Tokens

To restyle vertical navigation items, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token sets `md.comp.nav-bar` and `md.comp.nav-bar.item.vertical`.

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
  --mo-comp-nav-bar-item-vertical-active-indicator-height: 32px;
  --mo-comp-nav-bar-item-vertical-active-indicator-width: 56px;
  --mo-comp-nav-bar-item-vertical-container-between-space: var(--mo-sys-measurement-space75);
  --mo-comp-nav-bar-item-vertical-active-indicator-icon-label-space: var(--mo-sys-measurement-space50);
}
```

## Read more

- [Navigation bar](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-bar/specs) and [Guidelines](https://m3.material.io/components/navigation-bar/guidelines) of navigation bars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
