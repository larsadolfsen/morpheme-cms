# Switch

What a switch's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role and name:** a switch is a checkbox with the native `switch` attribute, so it has the `switch` role, named by its label, and a click on the label changes it
- **Keys:** Tab moves to the switch, and Space or Enter turns it on or off

## Keep it when you extend it

A block or part built on the switch keeps these guarantees when it follows these rules:

1. Use an `input` of type `checkbox` with the `switch` attribute inside its `label`
2. Give every switch a visible label
3. Apply the change as soon as the switch changes, because a switch has no submit step
4. Keep one tab stop for each switch

```html
<label class="mo-switch"><input type="checkbox" switch> Cookie banner</label>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/switch/accessibility) of switchs in Material 3

## What's missing

None.

## Open questions

None.
