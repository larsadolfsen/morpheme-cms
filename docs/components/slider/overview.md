# Slider

A slider sets a value by dragging, like the zoom when you crop an image

- Three variants: standard, centered, range
- Used in the editor, like the zoom when you crop an image
- Not stored: it sets the value of a field

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-slider` |
| Variant classes | Standard slider: none, the default<br>Centered slider: `mo-is-centered`<br>Range slider: none, the default |
| Tokens | `--mo-comp-slider-*` |

## Example

The HTML of a standard slider:

```html
<label class="mo-slider">
  Corner radius
  <input type="range" min="0" max="48" value="16">
</label>
```

## Variants

| Variant |
| :--- |
| [Standard slider](standard.md) |
| [Centered slider](centered.md) |
| [Range slider](range.md) |

## Where Morpheme uses it

- **Editor:** A slider sets the zoom when you crop an image.

## Markup

A slider is an `input` of type `range` inside its `label`. A value shown beside it is an `output`:

```html
<output class="mo-slider__value">16</output>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A slider has the `slider` role, named by its label.
- The arrow keys change the value by one step, and Home and End go to the minimum and the maximum.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every slider handle.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/sliders/overview), [Specs](https://m3.material.io/components/sliders/specs), [Guidelines](https://m3.material.io/components/sliders/guidelines), and [Accessibility](https://m3.material.io/components/sliders/accessibility) of sliders in Material 3

## What's missing

None.

## Open questions

None.
