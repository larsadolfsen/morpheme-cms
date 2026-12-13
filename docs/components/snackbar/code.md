# Snackbar

The markup, classes, and tokens of a snackbar

## Example

The HTML of the snackbar that confirms a copied link:

```html
<div class="mo-snackbar" role="status">
  <p class="mo-snackbar__supporting-text">Link copied</p>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-snackbar` |
| Tokens | `--mo-comp-snackbar-*` |

## Markup

A snackbar is a live region with the `status` role, so a screen reader reads it without moving the focus. A snackbar about an error has the `alert` role:

```html
<div class="mo-snackbar" role="status">
  <p class="mo-snackbar__supporting-text">Page published</p>
  <button type="button" class="mo-button mo-is-text">View</button>
</div>
```

## Tokens

To change the snackbar in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.snackbar.json`.

```css
:root {
  --mo-comp-snackbar-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-snackbar-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-snackbar-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-snackbar-container-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-snackbar-with-single-line-container-height: 48px;
  --mo-comp-snackbar-with-two-lines-container-height: 68px;
  --mo-comp-snackbar-action-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-snackbar-action-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-snackbar-action-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-snackbar-action-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-snackbar-action-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-snackbar-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-size: 24px;
  --mo-comp-snackbar-supporting-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-supporting-text-font: var(--mo-sys-typescale-body-medium-font);
  --mo-comp-snackbar-supporting-text-line-height: var(--mo-sys-typescale-body-medium-line-height);
  --mo-comp-snackbar-supporting-text-size: var(--mo-sys-typescale-body-medium-size);
  --mo-comp-snackbar-supporting-text-tracking: var(--mo-sys-typescale-body-medium-tracking);
  --mo-comp-snackbar-supporting-text-weight: var(--mo-sys-typescale-body-medium-weight);
  --mo-comp-snackbar-action-hover-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-hover-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-snackbar-icon-hover-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-snackbar-icon-hover-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-action-focus-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-focus-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-snackbar-icon-focus-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-snackbar-icon-focus-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-action-pressed-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-pressed-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-snackbar-icon-pressed-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-snackbar-icon-pressed-icon-color: var(--mo-sys-color-inverse-on-surface);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/snackbar/specs) of snackbars in Material 3

## What's missing

None.

## Open questions

None.
