# Filled icon button

A filled icon button is an icon on a container in the primary color, for the most important action in a group.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` `mo-is-filled` |
| Tokens | `--mo-comp-icon-button-filled-*` |

## Example

The HTML of a filled icon button:

```html
<button type="button" class="mo-icon-button mo-is-filled" aria-label="Next">
  <span class="mo-icon" aria-hidden="true">arrow_forward</span>
</button>
```

## Tokens

To change the filled icon button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.icon-button.filled.json`.

```css
:root {
  --mo-comp-icon-button-filled-container-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-filled-unselected-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-icon-button-filled-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-filled-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-filled-disabled-container-opacity: 0.1;
  --mo-comp-icon-button-filled-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-filled-disabled-icon-opacity: 0.38;
  --mo-comp-icon-button-filled-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-icon-button-filled-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-icon-button-filled-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-icon-button-filled-pressed-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-icon-button-filled-unselected-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-filled-selected-pressed-icon-color: var(--mo-sys-color-on-primary);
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
