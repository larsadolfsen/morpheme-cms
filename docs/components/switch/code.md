# Switch

The markup, classes, and tokens of a switch, and how to use and extend them in an app or a theme

## Example

The HTML of a switch:

```html
<label class="mo-switch">
  <input type="checkbox" switch checked>
  Show the main menu
</label>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-switch` |
| Tokens | `--mo-comp-switch-*` |

## Markup

A switch is an `input` of type `checkbox` with the `switch` attribute, inside its `label`:

```html
<label class="mo-switch"><input type="checkbox" switch> Cookie banner</label>
```

A browser without the `switch` attribute shows a checkbox. The theme loads `input-switch-polyfill` only when `'switch' in HTMLInputElement.prototype` is `false`, so a browser that has it loads nothing.

## Tokens

To change the switch in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.switch`.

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

## Use a switch in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render an `input` of type `checkbox` with the `switch` attribute inside its `label`
2. Add `mo-switch` to the `label`
3. Apply the change as soon as the switch changes

## Use a switch in a theme

A theme changes a switch by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the switch, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-switch-selected-track-color: var(--mo-sys-color-tertiary);
  --mo-comp-switch-selected-handle-color: var(--mo-sys-color-on-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/switch/specs) of switches in Material 3

## What's missing

None.

## Open questions

None.
