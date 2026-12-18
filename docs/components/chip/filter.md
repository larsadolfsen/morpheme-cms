# Filter chip

A filter chip narrows what a list shows, like the entries with one tag

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-chip mo-chip--filter` |
| Tokens | `--mo-comp-filter-chip-*` |

## Example

The HTML of a filter chip:

```html
<div class="mo-chip-set" role="group" aria-label="Tags">
  <button class="mo-chip mo-chip--filter" type="button" aria-pressed="true">recipes</button>
  <button class="mo-chip mo-chip--filter" type="button" aria-pressed="false">vegan</button>
</div>
```

- **Core:** filtering by tag and category is core, so a block on the [grid](../../foundations/layout/grids-spacing/grids.md#column-span) offers filter chips of its entries' tags or categories, like a blog's posts or a block of images
- **Turned on:** the block's `filterBy` is `keywords` for tags or `category` for categories. Without it, the block shows no filter chips
- **Same page:** each chip is a button that narrows the block where it stands, and `aria-pressed` marks the chosen chip. Tags have no pages of their own

## Tokens

To change the filter chip in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.filter-chip`.

```css
:root {
  --mo-comp-filter-chip-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-filter-chip-container-height: 32px;
  --mo-comp-filter-chip-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-filter-chip-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-filter-chip-flat-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-flat-unselected-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-filter-chip-flat-unselected-outline-width: 1px;
  --mo-comp-filter-chip-flat-selected-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-filter-chip-flat-selected-outline-width: 0px;
  --mo-comp-filter-chip-elevated-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-filter-chip-elevated-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-filter-chip-elevated-unselected-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-filter-chip-elevated-selected-container-color: var(--mo-sys-color-secondary-container);
  --mo-comp-filter-chip-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-filter-chip-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-filter-chip-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-filter-chip-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-filter-chip-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-filter-chip-unselected-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-selected-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-icon-icon-size: 18px;
  --mo-comp-filter-chip-with-leading-icon-selected-leading-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-leading-icon-unselected-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-filter-chip-with-trailing-icon-selected-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-trailing-icon-unselected-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-selected-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-trailing-icon-trailing-icon-unselected-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-leading-icon-leading-icon-unselected-color: var(--mo-sys-color-primary);
  --mo-comp-filter-chip-flat-disabled-unselected-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-flat-disabled-unselected-outline-opacity: 0.12;
  --mo-comp-filter-chip-flat-disabled-selected-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-flat-disabled-selected-container-opacity: 0.12;
  --mo-comp-filter-chip-elevated-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-elevated-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-elevated-disabled-container-opacity: 0.12;
  --mo-comp-filter-chip-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-disabled-label-text-opacity: 0.38;
  --mo-comp-filter-chip-with-leading-icon-disabled-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-with-leading-icon-disabled-leading-icon-opacity: 0.38;
  --mo-comp-filter-chip-with-trailing-icon-disabled-trailing-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-with-trailing-icon-disabled-trailing-icon-opacity: 0.38;
  --mo-comp-filter-chip-with-icon-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-filter-chip-with-icon-disabled-icon-opacity: 0.38;
  --mo-comp-filter-chip-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-filter-chip-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-filter-chip-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-filter-chip-flat-unselected-focus-outline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-elevated-focus-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-filter-chip-flat-selected-focus-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-flat-unselected-focus-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-unselected-focus-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-selected-focus-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-unselected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-filter-chip-selected-focus-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-selected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-filter-chip-with-leading-icon-selected-focus-leading-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-leading-icon-unselected-focus-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-filter-chip-with-trailing-icon-selected-focus-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-trailing-icon-unselected-focus-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-unselected-focus-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-selected-focus-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-elevated-hover-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-filter-chip-flat-selected-hover-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-filter-chip-flat-unselected-hover-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-unselected-hover-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-selected-hover-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-unselected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-filter-chip-selected-hover-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-selected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-filter-chip-with-leading-icon-selected-hover-leading-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-leading-icon-unselected-hover-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-filter-chip-with-trailing-icon-selected-hover-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-trailing-icon-unselected-hover-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-unselected-hover-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-selected-hover-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-elevated-pressed-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-filter-chip-flat-selected-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-flat-unselected-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filter-chip-unselected-pressed-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-selected-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-unselected-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-unselected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-filter-chip-selected-pressed-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-selected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-filter-chip-with-leading-icon-selected-pressed-leading-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-leading-icon-unselected-pressed-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-filter-chip-with-trailing-icon-selected-pressed-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-trailing-icon-unselected-pressed-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-unselected-pressed-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-selected-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-dragged-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-filter-chip-unselected-dragged-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-selected-dragged-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-unselected-dragged-state-layer-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-unselected-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-filter-chip-selected-dragged-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-selected-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-filter-chip-with-leading-icon-selected-dragged-leading-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-leading-icon-unselected-dragged-leading-icon-color: var(--mo-sys-color-primary);
  --mo-comp-filter-chip-with-trailing-icon-selected-dragged-trailing-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-filter-chip-with-trailing-icon-unselected-dragged-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-unselected-dragged-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-filter-chip-with-icon-selected-dragged-icon-color: var(--mo-sys-color-on-secondary-container);
}
```

## Read more

- [Chip](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/chips/specs) and [Guidelines](https://m3.material.io/components/chips/guidelines) of chips in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
