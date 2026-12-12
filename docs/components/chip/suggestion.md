# Suggestion chip

A suggestion chip offers a likely next step, like a tag to add.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-chip` `mo-is-suggestion` |
| Tokens | `--mo-comp-suggestion-chip-*` |

## Example

The HTML of a suggestion chip:

```html
<button type="button" class="mo-chip mo-is-suggestion">recipes</button>
```

## Tokens

To change the suggestion chip in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.suggestion-chip.json`.

```css
:root {
  --mo-comp-suggestion-chip-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-suggestion-chip-container-height: 32px;
  --mo-comp-suggestion-chip-flat-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-suggestion-chip-flat-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-suggestion-chip-flat-outline-width: 1px;
  --mo-comp-suggestion-chip-elevated-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-suggestion-chip-elevated-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-suggestion-chip-elevated-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-suggestion-chip-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-suggestion-chip-with-leading-icon-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-suggestion-chip-with-leading-icon-leading-icon-size: 18px;
  --mo-comp-suggestion-chip-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-suggestion-chip-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-suggestion-chip-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-suggestion-chip-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-suggestion-chip-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-suggestion-chip-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-flat-disabled-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-suggestion-chip-flat-disabled-outline-opacity: 0.12;
  --mo-comp-suggestion-chip-elevated-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-suggestion-chip-elevated-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-suggestion-chip-elevated-disabled-container-opacity: 0.12;
  --mo-comp-suggestion-chip-with-leading-icon-disabled-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-suggestion-chip-with-leading-icon-disabled-leading-icon-opacity: 0.38;
  --mo-comp-suggestion-chip-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-suggestion-chip-disabled-label-text-opacity: 0.38;
  --mo-comp-suggestion-chip-elevated-hover-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-suggestion-chip-with-leading-icon-hover-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-suggestion-chip-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-suggestion-chip-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-suggestion-chip-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-suggestion-chip-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-suggestion-chip-flat-focus-outline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-elevated-focus-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-suggestion-chip-with-leading-icon-focus-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-suggestion-chip-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-suggestion-chip-elevated-pressed-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-suggestion-chip-with-leading-icon-pressed-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-suggestion-chip-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-suggestion-chip-dragged-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-suggestion-chip-with-leading-icon-dragged-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-suggestion-chip-dragged-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-dragged-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-suggestion-chip-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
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
