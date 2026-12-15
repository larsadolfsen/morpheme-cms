# Slider

A slider sets a value by dragging, like the zoom when you crop an image

- Use a slider to set a value in a range
- Three variants: standard, centered, range
- A slider is not stored, and it sets the value of a field
- A form field with `componentType: Slider` stores the value

## Variants

There are three slider variants. Each sets a value in a range, so the variant you use depends on the kind of value.

| Variant |
| :--- |
| [Standard slider](standard.md) |
| [Centered slider](centered.md) |
| [Range slider](range.md) |

## When to use a slider

1. Use a standard slider to pick one value in a range, such as a zoom
2. Use a centered slider when the value can go both ways from a middle, such as a brightness
3. Use a range slider to pick a start and an end, such as a price range
4. Use a [text field](../text-field/overview.md) when people need to type an exact value

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Track | The line the handle moves along |
| Handle | The part that is dragged |
| Label | The name of the value |

## Example

A standard slider for a corner radius:

```html
<label class="mo-slider">
  Corner radius
  <input type="range" min="0" max="48" value="16">
</label>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/sliders/overview), [Specs](https://m3.material.io/components/sliders/specs), [Guidelines](https://m3.material.io/components/sliders/guidelines), and [Accessibility](https://m3.material.io/components/sliders/accessibility) of sliders in Material 3

## What's missing

None.

## Open questions

None.
