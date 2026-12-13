# Radio button

The markup, classes, and tokens of a radio button

## Example

The HTML of a set of radio buttons:

```html
<fieldset class="mo-radio-group">
  <legend>Image size</legend>
  <label class="mo-radio-button"><input type="radio" name="size" value="small"> Small</label>
  <label class="mo-radio-button"><input type="radio" name="size" value="large" checked> Large</label>
</fieldset>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-radio-button` |
| Tokens | `--mo-comp-radio-button-*` |

## Markup

Each radio button is an `input` of type `radio` inside its `label`. The set is a `fieldset` named by its `legend`:

```html
<label class="mo-radio-button"><input type="radio" name="size" value="small"> Small</label>
```

## Tokens

To change the radio button in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token file `docs/m3-tokens/md.comp.radio-button.json`.

```css
:root {
  --mo-comp-radio-button-selected-icon-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-unselected-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-radio-button-icon-size: 20px;
  --mo-comp-radio-button-state-layer-size: 40px;
  --mo-comp-radio-button-disabled-selected-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-disabled-selected-icon-opacity: 0.38;
  --mo-comp-radio-button-disabled-unselected-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-disabled-unselected-icon-opacity: 0.38;
  --mo-comp-radio-button-selected-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-selected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-radio-button-unselected-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-unselected-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-radio-button-selected-hover-icon-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-unselected-hover-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-selected-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-selected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-radio-button-unselected-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-unselected-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-radio-button-selected-focus-icon-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-unselected-focus-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-selected-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-radio-button-selected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-radio-button-unselected-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-unselected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-radio-button-selected-pressed-icon-color: var(--mo-sys-color-primary);
  --mo-comp-radio-button-unselected-pressed-icon-color: var(--mo-sys-color-on-surface);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/radio-button/specs) of radio buttons in Material 3

## What's missing

None.

## Open questions

None.
