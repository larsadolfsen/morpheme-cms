# Docked toolbar

A docked toolbar runs along the bottom edge of the screen, from side to side

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-toolbar` `mo-toolbar--docked` |
| Tokens | `--mo-comp-toolbar-docked-*`, `--mo-comp-toolbar-standard-*` |

## Example

The HTML of a docked toolbar:

```html
<div class="mo-toolbar mo-toolbar--docked" role="toolbar" aria-label="Book">
  <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
</div>
```

## Tokens

To restyle the docked toolbar, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token sets `md.comp.toolbar.docked` and `md.comp.toolbar.standard`.

```css
:root {
  --mo-comp-toolbar-docked-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-docked-container-height: 64px;
  --mo-comp-toolbar-docked-container-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-toolbar-docked-container-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-toolbar-docked-container-max-spacing: 32px;
  --mo-comp-toolbar-docked-container-min-spacing: 4px;
  --mo-comp-toolbar-docked-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-toolbar-standard-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-standard-button-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-toolbar-standard-selected-button-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-toolbar-standard-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-toolbar-standard-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-toolbar-standard-disabled-icon-opacity: 0.38;
  --mo-comp-toolbar-standard-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-toolbar-standard-disabled-label-text-opacity: 0.38;
  --mo-comp-toolbar-standard-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-toolbar-standard-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-hovered-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-hovered-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-hovered-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-toolbar-standard-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-focused-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-focused-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-focused-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-toolbar-standard-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-toolbar-standard-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-toolbar-standard-selected-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
}
```

## Read more

- [Toolbar](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/toolbars/specs) and [Guidelines](https://m3.material.io/components/toolbars/guidelines) of toolbars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.

## The page's toolbar on a phone

A docked toolbar can hold the page's main action in the middle, instead of a floating button (Material 3: "Docked with embedded primary action instead of FAB"). Add `data-page-toolbar` to fix it to the bottom of the window on a phone, and put the main action in the toolbar as its only or middle child. The theme's `Toolbar` does both with `page` and `primary`.

```html
<div class="mo-toolbar mo-is-docked mo-is-standard mo-is-with-primary" role="toolbar" aria-label="Actions" data-page-toolbar>
  <a class="mo-button mo-is-filled mo-is-medium" href="/book/">Book an appointment</a>
</div>
```

- The toolbar slides out of sight while the page scrolls down and comes back when it scrolls up. Add `data-keep-on-scroll` to keep it in place, for tools that should stay put while someone works. It needs a browser that knows the root's scroll-state query. Elsewhere the toolbar stays.
- By default the toolbar is shown on a phone only. Add `data-all-sizes` to show it at every window size, so the main action stays in the middle of the bottom toolbar on a tablet and a computer too (the theme's `Toolbar` has `allSizes`). A site's booking button works this way: Material 3 has no FAB for it.
- With the site's action bar on the page, the action bar is shown instead.
- The footer's last line leaves room for the toolbar's height while it is on the page.
