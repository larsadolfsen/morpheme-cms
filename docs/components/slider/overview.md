# Slider

A slider lets people choose a value or a range along a track, in one of three variants: standard, centered, or range.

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

- In the editor: the zoom when cropping an image
- The site stores nothing for it. It's part of the editor's screens and the theme's parts, not of the content

## Markup

A slider is an `input` of type `range` inside its `label`. A value shown beside it is an `output`:

```html
<output class="mo-slider__value">16</output>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A slider has the `slider` role, named by its label
- The arrow keys change the value by one step, and Home and End go to the minimum and the maximum
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every slider handle

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/sliders/overview), [Specs](https://m3.material.io/components/sliders/specs), [Guidelines](https://m3.material.io/components/sliders/guidelines), and [Accessibility](https://m3.material.io/components/sliders/accessibility) of sliders in Material 3
