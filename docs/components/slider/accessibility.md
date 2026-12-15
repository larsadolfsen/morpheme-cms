# Slider

What a slider's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role:** a slider has the `slider` role, named by its label
- **Keys:** the arrow keys change the value by one step, and Home and End go to the minimum and the maximum

## Keep it when you extend it

A block or part built on the slider keeps these guarantees when it follows these rules:

1. Use an `input` of type `range`, so the role and the keys come with it
2. Give every slider a visible label
3. Name each handle of a range slider, like "Minimum price"
4. Keep one tab stop for each handle

```html
<fieldset class="mo-slider mo-slider__range">
  <legend>Price</legend>
  <input type="range" min="0" max="100" value="20" aria-label="Minimum price">
  <input type="range" min="0" max="100" value="80" aria-label="Maximum price">
</fieldset>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/sliders/accessibility) of sliders in Material 3

## What's missing

None.

## Open questions

None.
