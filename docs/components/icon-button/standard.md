# Standard icon button

A standard icon button is an icon without a container, for actions beside other content.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` `mo-is-standard` |
| Tokens | `--mo-comp-icon-button-standard-*` |

## Example

The HTML of a standard icon button:

```html
<button type="button" class="mo-icon-button mo-is-standard" aria-label="Share on LinkedIn">
  <span class="mo-icon" aria-hidden="true">share</span>
</button>
```

## Tokens

To change the standard icon button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.icon-button.standard.json`.

```css
:root {
  --mo-comp-icon-button-standard-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-icon-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-standard-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-standard-disabled-icon-opacity: 0.38;
  --mo-comp-icon-button-standard-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-hovered-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-hovered-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-standard-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-icon-button-standard-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-hovered-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-hovered-icon-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-standard-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-focused-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-focused-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-standard-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-icon-button-standard-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-focused-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-focused-icon-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-standard-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-icon-button-standard-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-icon-button-standard-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-unselected-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-icon-button-standard-selected-pressed-icon-color: var(--mo-sys-color-primary);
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
