# Secondary tabs

Secondary tabs, with `componentType: SecondaryTabs`, switch between views inside one part of a screen.

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `SecondaryTabs` |
| Class | `mo-tabs` `mo-is-secondary` |
| Tokens | `--mo-comp-secondary-navigation-tab-*` |

## Example

The HTML of a secondary tabs:

```html
<div class="mo-tabs mo-is-secondary" role="tablist" aria-label="Media">
  <button type="button" class="mo-tabs__tab" role="tab" aria-selected="true" aria-controls="images">Images</button>
  <button type="button" class="mo-tabs__tab" role="tab" aria-selected="false" aria-controls="videos">Videos</button>
</div>
```

## Tokens

To change the secondary tabs in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.secondary-navigation-tab.json`.

```css
:root {
  --mo-comp-secondary-navigation-tab-container-color: var(--mo-sys-color-surface);
  --mo-comp-secondary-navigation-tab-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-secondary-navigation-tab-container-height: 48px;
  --mo-comp-secondary-navigation-tab-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-secondary-navigation-tab-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-secondary-navigation-tab-label-text-font: var(--mo-sys-typescale-title-small-font);
  --mo-comp-secondary-navigation-tab-label-text-line-height: var(--mo-sys-typescale-title-small-line-height);
  --mo-comp-secondary-navigation-tab-label-text-size: var(--mo-sys-typescale-title-small-size);
  --mo-comp-secondary-navigation-tab-label-text-weight: var(--mo-sys-typescale-title-small-weight);
  --mo-comp-secondary-navigation-tab-label-text-tracking: var(--mo-sys-typescale-title-small-tracking);
  --mo-comp-secondary-navigation-tab-active-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-secondary-navigation-tab-with-icon-icon-size: 24px;
  --mo-comp-secondary-navigation-tab-with-icon-active-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-with-icon-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-secondary-navigation-tab-divider-color: var(--mo-sys-color-surface-variant);
  --mo-comp-secondary-navigation-tab-divider-height: 1px;
  --mo-comp-secondary-navigation-tab-active-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-secondary-navigation-tab-active-indicator-height: 2px;
  --mo-comp-secondary-navigation-tab-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-secondary-navigation-tab-with-icon-hover-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-secondary-navigation-tab-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-secondary-navigation-tab-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-inner-offset);
  --mo-comp-secondary-navigation-tab-focus-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-secondary-navigation-tab-with-icon-focus-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-secondary-navigation-tab-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-secondary-navigation-tab-with-icon-pressed-icon-color: var(--mo-sys-color-on-surface);
}
```

## Read more

- [Tabs](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tabs/specs) and [Guidelines](https://m3.material.io/components/tabs/guidelines) of tabs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
