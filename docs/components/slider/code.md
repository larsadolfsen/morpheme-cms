# Slider

The markup, classes, and tokens of a slider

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
| Variant classes | Standard slider: none, the default<br>Centered slider: `mo-is-centered`<br>Range slider: none, the default |
| Tokens | `--mo-comp-slider-*` |

## Markup

A slider is an `input` of type `range` inside its `label`. A value shown beside it is an `output`:

```html
<output class="mo-slider__value">16</output>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/sliders/specs) of sliders in Material 3

## What's missing

None.

## Open questions

None.
