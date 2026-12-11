# Switch

A switch turns one setting on or off, and the change takes effect at once.

The HTML of a switch:

```html
<label class="mo-switch">
  <input type="checkbox" role="switch" checked>
  Show the main menu
</label>
```

## Where Morpheme uses it

- In the editor: settings that take effect at once, like turning the main menu or an app on or off
- The site stores nothing for it. It's part of the editor's screens and the theme's parts, not of the content

## Markup

A switch is an `input` of type `checkbox` with the `switch` role, inside its `label`:

```html
<label class="mo-switch"><input type="checkbox" role="switch"> Cookie banner</label>
```

## Tokens

A theme that uses the switch fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.switch.json`, which resolves every token to a value.

```css
:root {
  --mo-comp-switch-selected-icon-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-icon-size: 16px;
  --mo-comp-switch-unselected-icon-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-unselected-icon-size: 16px;
  --mo-comp-switch-track-height: 32px;
  --mo-comp-switch-track-width: 52px;
  --mo-comp-switch-unselected-track-outline-color: var(--mo-sys-color-outline);
  --mo-comp-switch-track-outline-width: 2px;
  --mo-comp-switch-track-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-switch-selected-track-color: var(--mo-sys-color-primary);
  --mo-comp-switch-unselected-track-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-unselected-handle-height: 16px;
  --mo-comp-switch-with-icon-handle-height: 24px;
  --mo-comp-switch-selected-handle-height: 24px;
  --mo-comp-switch-pressed-handle-height: 28px;
  --mo-comp-switch-unselected-handle-width: 16px;
  --mo-comp-switch-with-icon-handle-width: 24px;
  --mo-comp-switch-selected-handle-width: 24px;
  --mo-comp-switch-pressed-handle-width: 28px;
  --mo-comp-switch-handle-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-switch-selected-handle-color: var(--mo-sys-color-on-primary);
  --mo-comp-switch-unselected-handle-color: var(--mo-sys-color-outline);
  --mo-comp-switch-handle-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-switch-handle-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-switch-handle-height: 20px;
  --mo-comp-switch-handle-width: 20px;
  --mo-comp-switch-state-layer-size: 40px;
  --mo-comp-switch-state-layer-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-switch-disabled-selected-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-disabled-selected-icon-opacity: 0.38;
  --mo-comp-switch-disabled-unselected-icon-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-disabled-unselected-icon-opacity: 0.38;
  --mo-comp-switch-disabled-track-opacity: 0.12;
  --mo-comp-switch-disabled-selected-track-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-disabled-unselected-track-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-disabled-unselected-track-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-disabled-unselected-handle-opacity: 0.38;
  --mo-comp-switch-disabled-selected-handle-opacity: 1;
  --mo-comp-switch-disabled-selected-handle-color: var(--mo-sys-color-surface);
  --mo-comp-switch-disabled-unselected-handle-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-disabled-handle-opacity: 0.38;
  --mo-comp-switch-disabled-handle-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-switch-selected-hover-icon-color: var(--mo-sys-color-primary);
  --mo-comp-switch-unselected-hover-icon-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-selected-hover-track-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-switch-unselected-hover-track-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-unselected-hover-track-outline-color: var(--mo-sys-color-outline);
  --mo-comp-switch-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-unselected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-switch-selected-hover-handle-color: var(--mo-sys-color-primary-container);
  --mo-comp-switch-unselected-hover-handle-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-switch-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-switch-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-switch-focus-indicator-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-switch-selected-focus-icon-color: var(--mo-sys-color-primary);
  --mo-comp-switch-unselected-focus-icon-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-selected-focus-track-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-switch-unselected-focus-track-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-unselected-focus-track-outline-color: var(--mo-sys-color-outline);
  --mo-comp-switch-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-unselected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-switch-selected-focus-handle-color: var(--mo-sys-color-primary-container);
  --mo-comp-switch-unselected-focus-handle-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-switch-selected-pressed-icon-color: var(--mo-sys-color-primary);
  --mo-comp-switch-unselected-pressed-icon-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-selected-pressed-track-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-switch-selected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-switch-unselected-pressed-track-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-switch-unselected-pressed-track-outline-color: var(--mo-sys-color-outline);
  --mo-comp-switch-unselected-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-switch-unselected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-switch-selected-pressed-handle-color: var(--mo-sys-color-primary-container);
  --mo-comp-switch-unselected-pressed-handle-color: var(--mo-sys-color-on-surface-variant);
}
```

## Accessibility

- A switch has the `switch` role, named by its label, and a click on the label changes it
- Tab moves to the switch, and Space or Enter turns it on or off
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every switch

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/switch/overview), [Specs](https://m3.material.io/components/switch/specs), [Guidelines](https://m3.material.io/components/switch/guidelines), and [Accessibility](https://m3.material.io/components/switch/accessibility) of switches in Material 3
