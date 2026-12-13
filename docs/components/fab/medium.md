# Medium FAB

A medium FAB is a floating action button 80 pixels square, for a screen with more room.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-fab` `mo-is-medium` |
| Tokens | `--mo-comp-fab-medium-*`, `--mo-comp-fab-primary-container-*` |

## Example

The HTML of a medium FAB:

```html
<button type="button" class="mo-fab mo-is-medium mo-is-primary-container" aria-label="New page">
  <span class="mo-icon" aria-hidden="true">add</span>
</button>
```

## Tokens

To change the medium FAB in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.fab.medium.json` and `docs/m3-tokens/md.comp.fab.primary-container.json`.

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

- [FAB](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/floating-action-button/specs) and [Guidelines](https://m3.material.io/components/floating-action-button/guidelines) of FABs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
