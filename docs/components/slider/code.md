# Slider

The markup, classes, and tokens of a slider, and how to use and extend them in an app or a theme

## Example

The HTML of a standard slider:

```html
<label class="mo-slider">
  Corner radius
  <input type="range" min="0" max="48" value="16">
</label>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-slider` |
| Variant classes | Standard slider: none, the default<br>Centered slider: `mo-slider--centered`<br>Range slider: none, the default |
| Tokens | `--mo-comp-slider-*` |

## Markup

A slider is an `input` of type `range` inside its `label`. A value shown beside it is an `output`:

```html
<output class="mo-slider__value">16</output>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a slider in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render an `input` of type `range` with `min`, `max`, and `value`, inside a `label` with `mo-slider`
2. Add `mo-slider--centered` for a centered slider
3. Use a `fieldset` with `mo-slider__range` and two inputs for a range slider, each with its own name

## Use a slider in a theme

A theme changes a slider by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the slider, from the variant pages
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-slider-handle-color: var(--mo-sys-color-tertiary);
  --mo-comp-slider-active-track-color: var(--mo-sys-color-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/sliders/specs) of sliders in Material 3

## What's missing

None.

## Open questions

None.
