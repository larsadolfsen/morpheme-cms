# Primary tabs

Primary tabs, with `componentType: PrimaryTabs`, sit under the app bar and switch between the main destinations.

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `PrimaryTabs` |
| Class | `mo-tabs` `mo-is-primary` |
| Tokens | `--mo-comp-primary-navigation-tab-*` |

## Example

The HTML of a primary tabs:

```html
<nav class="mo-tabs mo-is-primary" aria-label="Mobile menu">
  <ul>
    <li><a class="mo-tabs__tab" href="/menu/" aria-current="page">Menu</a></li>
    <li><a class="mo-tabs__tab" href="/book/">Book</a></li>
  </ul>
</nav>
```

## Tokens

To change the primary tabs in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.primary-navigation-tab.json`.

```css
:root {
  --mo-comp-primary-navigation-tab-container-color: var(--mo-sys-color-surface);
  --mo-comp-primary-navigation-tab-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-primary-navigation-tab-container-height: 48px;
  --mo-comp-primary-navigation-tab-with-icon-and-label-text-container-height: 64px;
  --mo-comp-primary-navigation-tab-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-primary-navigation-tab-with-label-text-label-text-font: var(--mo-sys-typescale-title-small-font);
  --mo-comp-primary-navigation-tab-with-label-text-label-text-line-height: var(--mo-sys-typescale-title-small-line-height);
  --mo-comp-primary-navigation-tab-with-label-text-label-text-size: var(--mo-sys-typescale-title-small-size);
  --mo-comp-primary-navigation-tab-with-label-text-label-text-weight: var(--mo-sys-typescale-title-small-weight);
  --mo-comp-primary-navigation-tab-with-label-text-label-text-tracking: var(--mo-sys-typescale-title-small-tracking);
  --mo-comp-primary-navigation-tab-with-label-text-active-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-label-text-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-primary-navigation-tab-with-icon-icon-size: 24px;
  --mo-comp-primary-navigation-tab-with-icon-active-icon-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-icon-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-primary-navigation-tab-divider-color: var(--mo-sys-color-surface-variant);
  --mo-comp-primary-navigation-tab-divider-height: 1px;
  --mo-comp-primary-navigation-tab-active-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-active-indicator-height: 3px;
  --mo-comp-primary-navigation-tab-active-indicator-shape: [object Object]px;
  --mo-comp-primary-navigation-tab-with-label-text-active-hover-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-label-text-inactive-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-active-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-active-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-primary-navigation-tab-inactive-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-inactive-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-primary-navigation-tab-with-icon-active-hover-icon-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-icon-inactive-hover-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-primary-navigation-tab-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-primary-navigation-tab-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-inner-offset);
  --mo-comp-primary-navigation-tab-with-label-text-active-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-label-text-inactive-focus-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-active-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-active-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-primary-navigation-tab-inactive-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-inactive-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-primary-navigation-tab-with-icon-active-focus-icon-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-icon-inactive-focus-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-with-label-text-active-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-label-text-inactive-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-primary-navigation-tab-active-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-active-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-primary-navigation-tab-inactive-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-inactive-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-primary-navigation-tab-with-icon-active-pressed-icon-color: var(--mo-sys-color-primary);
  --mo-comp-primary-navigation-tab-with-icon-inactive-pressed-icon-color: var(--mo-sys-color-on-surface);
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
