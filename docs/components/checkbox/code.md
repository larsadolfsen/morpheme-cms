# Checkbox

The markup, classes, and tokens of a checkbox, and how to use and extend them in an app or a theme

## Example

The HTML of a checkbox in the cookie banner:

```html
<label class="mo-checkbox">
  <input type="checkbox" name="statistics">
  Statistics
</label>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-checkbox` |
| Tokens | `--mo-comp-checkbox-*` |

## Markup

A checkbox is an `input` of type `checkbox` inside its `label`, so a click on the text ticks it too:

```html
<label class="mo-checkbox">
  <input type="checkbox" name="terms" aria-invalid="true" aria-describedby="terms-error">
  I accept the terms
</label>
<p id="terms-error">Accept the terms to continue.</p>
```

## Tokens

To change the checkbox in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.checkbox`.

```css
:root {
  --mo-comp-checkbox-container-width: 18px;
  --mo-comp-checkbox-container-height: 18px;
  --mo-comp-checkbox-container-size: 18px;
  --mo-comp-checkbox-container-shape: 2px;
  --mo-comp-checkbox-unselected-outline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-checkbox-unselected-outline-width: 2px;
  --mo-comp-checkbox-selected-container-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-selected-outline-width: 0px;
  --mo-comp-checkbox-unselected-error-outline-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-selected-error-container-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-icon-size: 18px;
  --mo-comp-checkbox-selected-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-checkbox-selected-error-icon-color: var(--mo-sys-color-on-error);
  --mo-comp-checkbox-unselected-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-state-layer-size: 40px;
  --mo-comp-checkbox-state-layer-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-checkbox-unselected-disabled-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-disabled-outline-width: 2px;
  --mo-comp-checkbox-unselected-disabled-container-opacity: 0.38;
  --mo-comp-checkbox-selected-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-selected-disabled-container-opacity: 0.38;
  --mo-comp-checkbox-selected-disabled-container-outline-width: 0px;
  --mo-comp-checkbox-selected-disabled-icon-color: var(--mo-sys-color-surface);
  --mo-comp-checkbox-disabled-selected-icon-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-disabled-selected-icon-opacity: 0.38;
  --mo-comp-checkbox-disabled-unselected-icon-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-disabled-unselected-icon-opacity: 0.38;
  --mo-comp-checkbox-unselected-hover-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-hover-outline-width: 2px;
  --mo-comp-checkbox-selected-hover-container-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-selected-hover-outline-width: 0px;
  --mo-comp-checkbox-unselected-error-hover-outline-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-unselected-error-hover-outline-width: 2px;
  --mo-comp-checkbox-selected-error-hover-container-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-selected-error-hover-outline-width: 0px;
  --mo-comp-checkbox-selected-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-selected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-checkbox-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-checkbox-error-hover-state-layer-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-error-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-checkbox-selected-hover-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-checkbox-selected-error-hover-icon-color: var(--mo-sys-color-on-error);
  --mo-comp-checkbox-unselected-hover-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-checkbox-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-checkbox-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-checkbox-unselected-focus-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-focus-outline-width: 2px;
  --mo-comp-checkbox-selected-focus-container-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-selected-focus-outline-width: 0px;
  --mo-comp-checkbox-unselected-error-focus-outline-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-unselected-error-focus-outline-width: 2px;
  --mo-comp-checkbox-selected-error-focus-container-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-selected-error-focus-outline-width: 0px;
  --mo-comp-checkbox-error-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-checkbox-selected-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-selected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-checkbox-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-checkbox-error-focus-state-layer-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-selected-focus-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-checkbox-selected-error-focus-icon-color: var(--mo-sys-color-on-error);
  --mo-comp-checkbox-unselected-focus-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-pressed-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-unselected-pressed-outline-width: 2px;
  --mo-comp-checkbox-selected-pressed-container-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-selected-pressed-outline-width: 0px;
  --mo-comp-checkbox-unselected-error-pressed-outline-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-unselected-error-pressed-outline-width: 2px;
  --mo-comp-checkbox-selected-error-pressed-container-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-selected-error-pressed-outline-width: 0px;
  --mo-comp-checkbox-unselected-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-checkbox-unselected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-checkbox-selected-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-checkbox-selected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-checkbox-error-pressed-state-layer-color: var(--mo-sys-color-error);
  --mo-comp-checkbox-error-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-checkbox-selected-pressed-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-checkbox-selected-error-pressed-icon-color: var(--mo-sys-color-on-error);
  --mo-comp-checkbox-unselected-pressed-icon-color: var(--mo-sys-color-on-surface);
}
```

## Use a checkbox in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render an `input` of type `checkbox` inside its `label`, so a click on the text ticks it
2. Add `mo-checkbox` to the `label`
3. Set `aria-invalid="true"` on the `input` when the choice is invalid, and `aria-describedby` that names the error message. The error styles follow `aria-invalid`

## Use a checkbox in a theme

A theme changes a checkbox by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the checkbox, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-checkbox-selected-container-color: var(--mo-sys-color-tertiary);
  --mo-comp-checkbox-selected-icon-color: var(--mo-sys-color-on-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/checkbox/specs) of checkboxes in Material 3

## What's missing

None.

## Open questions

None.
