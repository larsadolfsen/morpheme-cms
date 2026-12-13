# Docked toolbar

A docked toolbar runs along the bottom edge of the screen, from side to side

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-toolbar` `mo-is-docked` |
| Tokens | `--mo-comp-toolbar-docked-*`, `--mo-comp-toolbar-standard-*` |

## Example

The HTML of a docked toolbar:

```html
<div class="mo-toolbar mo-is-docked" role="toolbar" aria-label="Book">
  <a class="mo-button mo-is-filled" href="/book/">Book a table</a>
</div>
```

## Tokens

To restyle the docked toolbar, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from `docs/m3-tokens/md.comp.toolbar.docked.json` and `docs/m3-tokens/md.comp.toolbar.standard.json`.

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

- [Toolbar](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/toolbars/specs) and [Guidelines](https://m3.material.io/components/toolbars/guidelines) of toolbars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
