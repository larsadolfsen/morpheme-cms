# Medium FAB

A medium FAB is a floating action button 80 pixels square, with a 28-pixel icon

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-fab` `mo-is-medium` |
| Tokens | `--mo-comp-fab-medium-*`, `--mo-comp-fab-primary-container-*` |

## Example

The HTML of a medium FAB:

```html
<button type="button" class="mo-fab mo-is-medium mo-is-primary-container" aria-label="New page">
  <svg aria-hidden="true">…</svg>
</button>
```

## Tokens

To restyle the medium FAB, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from `docs/m3-tokens/md.comp.fab.medium.json` and `docs/m3-tokens/md.comp.fab.primary-container.json`.

```css
:root {
  --mo-comp-fab-medium-container-height: 80px;
  --mo-comp-fab-medium-container-width: 80px;
  --mo-comp-fab-medium-icon-size: 28px;
  --mo-comp-fab-medium-container-shape: var(--mo-sys-shape-corner-large-increased);
  --mo-comp-fab-primary-container-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-fab-primary-container-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-fab-primary-container-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-primary-container-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-primary-container-hovered-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-fab-primary-container-hovered-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-primary-container-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-fab-primary-container-hovered-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-primary-container-focused-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-primary-container-focused-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-primary-container-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-fab-primary-container-focused-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-primary-container-pressed-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-primary-container-pressed-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-primary-container-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-fab-primary-container-pressed-icon-color: var(--mo-sys-color-on-primary-container);
}
```

## Read more

- [FAB](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/floating-action-button/specs) and [Guidelines](https://m3.material.io/components/floating-action-button/guidelines) of FABs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
