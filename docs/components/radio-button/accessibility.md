# Radio button

What a radio button's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Group:** the set has the `radiogroup` role from its `fieldset`, named by its `legend`
- **Name:** each radio button is named by its label, and a click on the label chooses it
- **Keys:** Tab enters the group on its chosen radio button, or on the first one when none is chosen. The arrow keys move to and choose the next or previous one, and wrap around

## Keep it when you extend it

A block or part built on the radio button keeps these guarantees when it follows these rules:

1. Use a `fieldset` with a `legend` for the set, so the group role and name come with it
2. Use `input` elements of type `radio` with the same `name`
3. Give every radio button a visible label
4. Keep one tab stop for the whole group

```html
<fieldset class="mo-radio-group">
  <legend>Image size</legend>
  <label class="mo-radio-button"><input type="radio" name="size" value="small"> Small</label>
  <label class="mo-radio-button"><input type="radio" name="size" value="large" checked> Large</label>
</fieldset>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/radio-button/accessibility) of radio buttons in Material 3

## What's missing

None.

## Open questions

None.
