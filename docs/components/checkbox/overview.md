# Checkbox

Checkboxes let users select one or more items from a list, or turn an item on or off.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-checkbox` |
| Tokens | `--mo-comp-checkbox-*` |

## Example

The HTML of a checkbox in the cookie banner:

```html
<label class="mo-checkbox">
  <input type="checkbox" name="statistics">
  Statistics
</label>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/checkbox/overview):

- Use checkboxes, not switches or radio buttons, when people can choose more than one option.
- Keep labels easy to scan.

## Where Morpheme uses it

- **Site:** Checkboxes list the cookie categories under **Advanced** in the cookie banner.
- **Editor:** Checkboxes choose more than one item, like rows to delete, and settings in forms.

## Markup

A checkbox is an `input` of type `checkbox` inside its `label`, so a click on the text ticks it too:

```html
<label class="mo-checkbox mo-is-error">
  <input type="checkbox" name="terms" aria-invalid="true" aria-describedby="terms-error">
  I accept the terms
</label>
<p id="terms-error">Accept the terms to continue.</p>
```

## Tokens

To change the checkbox in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.checkbox.json`.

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

## Accessibility

- A checkbox's name is its label, and a click on the label changes it.
- Tab moves to the checkbox, and Space ticks or clears it.
- A checkbox with an error has `aria-invalid` and points to its message with `aria-describedby`.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every checkbox.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/checkbox/overview), [Specs](https://m3.material.io/components/checkbox/specs), [Guidelines](https://m3.material.io/components/checkbox/guidelines), and [Accessibility](https://m3.material.io/components/checkbox/accessibility) of checkboxes in Material 3
