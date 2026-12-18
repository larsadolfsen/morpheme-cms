# Tonal icon button

A tonal icon button sets its icon on a container in the secondary container color

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` `mo-icon-button--tonal` |
| Tokens | `--mo-comp-icon-button-tonal-*` |

## Example

The HTML of a tonal icon button:

```html
<button type="button" class="mo-icon-button mo-icon-button--tonal" aria-label="Next">
  <svg aria-hidden="true">…</svg>
</button>
```

## Tokens

To restyle the tonal icon button, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token set `md.comp.icon-button.tonal`.

```css
:root {
  --mo-comp-icon-button-tonal-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-icon-button-tonal-unselected-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-icon-button-tonal-selected-container-color: var(--mo-sys-color-secondary);
  --mo-comp-icon-button-tonal-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-icon-color: var(--mo-sys-color-on-secondary);
  --mo-comp-icon-button-tonal-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-tonal-disabled-container-opacity: 0.1;
  --mo-comp-icon-button-tonal-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-tonal-disabled-icon-opacity: 0.38;
  --mo-comp-icon-button-tonal-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-hovered-state-layer-color: var(--mo-sys-color-on-secondary);
  --mo-comp-icon-button-tonal-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-icon-button-tonal-hovered-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-hovered-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-hovered-icon-color: var(--mo-sys-color-on-secondary);
  --mo-comp-icon-button-tonal-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-focused-state-layer-color: var(--mo-sys-color-on-secondary);
  --mo-comp-icon-button-tonal-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-icon-button-tonal-focused-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-focused-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-focused-icon-color: var(--mo-sys-color-on-secondary);
  --mo-comp-icon-button-tonal-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-pressed-state-layer-color: var(--mo-sys-color-on-secondary);
  --mo-comp-icon-button-tonal-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-icon-button-tonal-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-unselected-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-icon-button-tonal-selected-pressed-icon-color: var(--mo-sys-color-on-secondary);
}
```

## Read more

- [Icon button](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/icon-buttons/specs) and [Guidelines](https://m3.material.io/components/icon-buttons/guidelines) of icon buttons in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
