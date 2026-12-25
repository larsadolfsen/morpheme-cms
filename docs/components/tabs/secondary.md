# Secondary tabs

Secondary tabs, with `componentType: SecondaryTabs`, switch between related views inside one area of a screen, or link pages in a second row

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `SecondaryTabs` |
| Class | `mo-tabs` `mo-tabs--secondary` |
| Tokens | `--mo-comp-secondary-navigation-tab-*` |

## Example

The HTML of secondary tabs that switch views. In a [tabs block](../../develop/blocks/tabs/overview.md), they're links, like [primary tabs](primary.md), with the class `mo-tabs--secondary`:

```html
<div class="mo-tabs mo-tabs--secondary" focusgroup="tablist nomemory" aria-label="Media">
  <button type="button" class="mo-tabs__tab" id="images-tab" aria-selected="true" focusgroupstart>Images</button>
  <button type="button" class="mo-tabs__tab" id="videos-tab" aria-selected="false">Videos</button>
</div>
```

## Tokens

To restyle secondary tabs, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token set `md.comp.secondary-navigation-tab`.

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

- [Tabs](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/tabs/specs) and [Guidelines](https://m3.material.io/components/tabs/guidelines) of tabs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
