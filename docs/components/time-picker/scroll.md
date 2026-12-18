# Scroll time picker

A scroll time picker sets the hour and minute in columns you scroll, inline in a form

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-time-picker` `mo-time-picker--scroll` |
| Tokens | `--mo-comp-scroll-field-*` |

## Example

The HTML of a scroll time picker:

```html
<div class="mo-time-picker mo-time-picker--scroll" role="group" aria-label="Publish at">
  <div class="mo-scroll-field" role="spinbutton" aria-label="Hour" aria-valuenow="9" aria-valuemin="0" aria-valuemax="23" tabindex="0">09</div>
  <div class="mo-scroll-field" role="spinbutton" aria-label="Minute" aria-valuenow="30" aria-valuemin="0" aria-valuemax="59" tabindex="0">30</div>
</div>
```

## Tokens

To restyle the scroll time picker, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token set `md.comp.scroll-field`.

```css
:root {
  --mo-comp-scroll-field-container-height: 200px;
  --mo-comp-scroll-field-container-min-height: 120px;
  --mo-comp-scroll-field-container-2-digits-min-width: 100px;
  --mo-comp-scroll-field-container-3-digits-min-width: 120px;
  --mo-comp-scroll-field-container-4-digits-min-width: 186px;
  --mo-comp-scroll-field-items-gap: var(--mo-sys-measurement-space200);
  --mo-comp-scroll-field-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-scroll-field-container-color: var(--mo-sys-color-surface-container-lowest);
  --mo-comp-scroll-field-item-unselected-color: var(--mo-sys-color-outline);
  --mo-comp-scroll-field-item-unselected-label-text-type: var(--mo-sys-typescale-display-medium);
  --mo-comp-scroll-field-item-selected-color: var(--mo-sys-color-on-surface);
  --mo-comp-scroll-field-item-selected-label-text-type: var(--mo-sys-typescale-emphasized-display-large);
  --mo-comp-scroll-field-selection-transition: var(--mo-sys-motion-spring-fast-spatial);
  --mo-comp-scroll-field-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-scroll-field-active-container-outline-color: var(--mo-sys-color-primary);
  --mo-comp-scroll-field-active-container-outline-width: 2px;
  --mo-comp-scroll-field-active-item-selected-color: var(--mo-sys-color-primary);
  --mo-comp-scroll-field-active-caret-color: var(--mo-sys-color-primary);
  --mo-comp-scroll-field-container-disabled-opacity: var(--mo-sys-state-disabled-state-layer-opacity);
  --mo-comp-scroll-field-item-disabled-opacity: var(--mo-sys-state-disabled-state-layer-opacity);
  --mo-comp-scroll-field-active-container-disabled-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-scroll-field-active-container-disabled-outline-opacity: var(--mo-sys-state-disabled-state-layer-opacity);
  --mo-comp-scroll-field-active-item-selected-disabled-color: var(--mo-sys-color-on-surface);
  --mo-comp-scroll-field-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-scroll-field-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-scroll-field-focused-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-scroll-field-focused-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-scroll-field-focused-indicator-outline-outer-offset: var(--mo-sys-state-focus-indicator-outer-offset);
}
```

## Read more

- [Time picker](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/time-pickers/specs) and [Guidelines](https://m3.material.io/components/time-pickers/guidelines) of time pickers in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
