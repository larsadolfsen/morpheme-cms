# Outlined icon button

An outlined icon button is an icon with an outline and no container.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` `mo-is-outlined` |
| Tokens | `--mo-comp-icon-button-outlined-*` |

## Example

The HTML of a outlined icon button:

```html
<button type="button" class="mo-icon-button mo-is-outlined" aria-label="Next">
  <span class="mo-icon" aria-hidden="true">arrow_forward</span>
</button>
```

## Tokens

To change the outlined icon button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.icon-button.outlined.json`.

```css
:root {
  --mo-comp-icon-button-outlined-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-icon-button-outlined-unselected-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-icon-button-outlined-selected-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-icon-button-outlined-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-icon-button-outlined-disabled-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-icon-button-outlined-unselected-disabled-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-icon-button-outlined-selected-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-outlined-selected-disabled-container-opacity: 0.1;
  --mo-comp-icon-button-outlined-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-outlined-disabled-icon-opacity: 0.38;
  --mo-comp-icon-button-outlined-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-hovered-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-icon-button-outlined-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-icon-button-outlined-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-hovered-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-icon-button-outlined-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-focused-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-icon-button-outlined-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-icon-button-outlined-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-focused-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-icon-button-outlined-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-pressed-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-icon-button-outlined-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-icon-button-outlined-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-unselected-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-outlined-selected-pressed-icon-color: var(--mo-sys-color-inverse-on-surface);
}
```

## Read more

- [Icon button](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/icon-buttons/specs) and [Guidelines](https://m3.material.io/components/icon-buttons/guidelines) of icon buttons in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
