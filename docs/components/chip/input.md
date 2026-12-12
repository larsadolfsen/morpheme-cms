# Input chip

An input chip is a piece of information a person entered, like a tag on a post, with a button that removes it.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-chip` `mo-is-input` |
| Tokens | `--mo-comp-input-chip-*` |

## Example

The HTML of a input chip:

```html
<span class="mo-chip mo-is-input">
  vegan
  <button type="button" class="mo-icon-button" aria-label="Remove vegan">
    <span class="mo-icon" aria-hidden="true">close</span>
  </button>
</span>
```

## Tokens

To change the input chip in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.input-chip.json`.

```css
:root {
  --mo-comp-input-chip-with-avatar-avatar-size: 24px;
  --mo-comp-input-chip-with-avatar-avatar-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-input-chip-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-input-chip-container-height: 32px;
  --mo-comp-input-chip-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-input-chip-unselected-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-input-chip-unselected-outline-width: 1px;
  --mo-comp-input-chip-selected-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-input-chip-selected-outline-width: 0px;
  --mo-comp-input-chip-outline-color: var(--mo-sys-color-outline);
  --mo-comp-input-chip-outline-width: 1px;
  --mo-comp-input-chip-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-input-chip-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-input-chip-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-input-chip-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-input-chip-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-input-chip-selected-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-leading-icon-leading-icon-size: 18px;
  --mo-comp-input-chip-with-leading-icon-selected-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-unselected-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-leading-icon-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-trailing-icon-size: 18px;
  --mo-comp-input-chip-with-trailing-icon-selected-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-with-trailing-icon-unselected-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-disabled-unselected-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-input-chip-disabled-unselected-outline-opacity: 0.12;
  --mo-comp-input-chip-disabled-selected-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-input-chip-disabled-selected-container-opacity: 0.12;
  --mo-comp-input-chip-disabled-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-input-chip-disabled-outline-opacity: 0.12;
  --mo-comp-input-chip-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-input-chip-disabled-label-text-opacity: 0.38;
  --mo-comp-input-chip-with-leading-icon-disabled-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-input-chip-with-leading-icon-disabled-leading-icon-opacity: 0.38;
  --mo-comp-input-chip-with-trailing-icon-disabled-trailing-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-input-chip-with-trailing-icon-disabled-trailing-icon-opacity: 0.38;
  --mo-comp-input-chip-with-avatar-disabled-avatar-opacity: 0.38;
  --mo-comp-input-chip-unselected-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-selected-hover-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-input-chip-selected-hover-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-selected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-input-chip-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-input-chip-with-leading-icon-unselected-hover-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-selected-hover-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-hover-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-unselected-hover-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-selected-hover-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-with-trailing-icon-hover-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-input-chip-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-input-chip-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-input-chip-unselected-focus-outline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-focus-outline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-selected-focus-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-input-chip-selected-focus-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-selected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-input-chip-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-input-chip-with-leading-icon-unselected-focus-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-selected-focus-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-focus-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-unselected-focus-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-selected-focus-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-with-trailing-icon-focus-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-selected-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-input-chip-selected-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-selected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-input-chip-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-input-chip-with-leading-icon-unselected-pressed-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-selected-pressed-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-leading-icon-pressed-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-unselected-pressed-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-trailing-icon-selected-pressed-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-with-trailing-icon-pressed-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-dragged-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-input-chip-unselected-dragged-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-selected-dragged-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-dragged-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-dragged-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-unselected-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-input-chip-selected-dragged-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-selected-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-input-chip-dragged-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-input-chip-with-trailing-icon-unselected-dragged-trailing-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-trailing-icon-selected-dragged-trailing-icon-color: var(--mo-sys-color-primary);
  --mo-comp-input-chip-with-trailing-icon-dragged-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-leading-icon-unselected-dragged-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-input-chip-with-leading-icon-selected-dragged-leading-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-input-chip-with-leading-icon-dragged-leading-icon-color: var(--mo-sys-color-on-surface-variant);
}
```

## Read more

- [Chip](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/chips/specs) and [Guidelines](https://m3.material.io/components/chips/guidelines) of chips in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
