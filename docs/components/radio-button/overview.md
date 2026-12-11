# Radio button

Radio buttons let people select one option from a set of options.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-radio-button` |
| Tokens | `--mo-comp-radio-button-*` |

## Example

The HTML of a set of radio buttons:

```html
<fieldset class="mo-radio-group">
  <legend>Image size</legend>
  <label class="mo-radio-button"><input type="radio" name="size" value="small"> Small</label>
  <label class="mo-radio-button"><input type="radio" name="size" value="large" checked> Large</label>
</fieldset>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/radio-button/overview):

- Use radio buttons, not switches, when people can choose only one item.
- Keep labels easy to scan.

## Where Morpheme uses it

- **Editor:** Radio buttons choose one option from a few, like an image's size in the media panel.

## Markup

Each radio button is an `input` of type `radio` inside its `label`. The set is a `fieldset` named by its `legend`:

```html
<label class="mo-radio-button"><input type="radio" name="size" value="small"> Small</label>
```

## Tokens

To change the radio button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.radio-button.json`.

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

## Accessibility

- The set has the `radiogroup` role from its `fieldset`, named by its `legend`. Each radio button is named by its label, and a click on the label chooses it.
- Tab moves into the set, to the chosen radio button or the first one. The arrow keys move to and choose the next or previous one, and wrap around.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every radio button.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/radio-button/overview), [Specs](https://m3.material.io/components/radio-button/specs), [Guidelines](https://m3.material.io/components/radio-button/guidelines), and [Accessibility](https://m3.material.io/components/radio-button/accessibility) of radio buttons in Material 3
