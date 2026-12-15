# Checkbox

What a checkbox's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a checkbox's name is its label, and a click on the label changes it
- **Keys:** Tab moves to the checkbox, and Space ticks or clears it
- **Error:** a checkbox with an error has `aria-invalid` and points to its message with `aria-describedby`

## Keep it when you extend it

A block or part built on the checkbox keeps these guarantees when it follows these rules:

1. Use an `input` of type `checkbox` inside its `label`, so the role and the name come with it
2. Give every checkbox a visible label
3. Set `aria-invalid` and `aria-describedby` when the choice has an error
4. Use one tab stop for each checkbox

```html
<label class="mo-checkbox mo-is-error">
  <input type="checkbox" name="terms" aria-invalid="true" aria-describedby="terms-error">
  I accept the terms
</label>
<p id="terms-error">Accept the terms to continue.</p>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/checkbox/accessibility) of checkboxes in Material 3

## What's missing

None.

## Open questions

None.
