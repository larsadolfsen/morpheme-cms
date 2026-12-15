# Radio button

A radio button picks one option from a few, like an image's size

- Use radio buttons to pick exactly one option from a few
- The options show together, so people compare them before choosing
- A radio button sets the value of a field, and the site does not store it on its own
- A form field with `componentType: RadioButton` stores the choice

## When to use a radio button

1. Use radio buttons for one choice from two to five options that people should see at once
2. Use a [checkbox](../checkbox/overview.md) to pick several options
3. Use a [menu](../menu/overview.md) or a select for a long list of options
4. Use a [switch](../switch/overview.md) for one setting that is on or off

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Group | The set, with its legend as the name |
| Icon | The circle, filled for the chosen option |
| Label | The text beside the circle. A click on it chooses the option |

## Example

A set of radio buttons for an image's size:

```html
<fieldset class="mo-radio-group">
  <legend>Image size</legend>
  <label class="mo-radio-button"><input type="radio" name="size" value="small"> Small</label>
  <label class="mo-radio-button"><input type="radio" name="size" value="large" checked> Large</label>
</fieldset>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/radio-button/overview), [Specs](https://m3.material.io/components/radio-button/specs), [Guidelines](https://m3.material.io/components/radio-button/guidelines), and [Accessibility](https://m3.material.io/components/radio-button/accessibility) of radio buttons in Material 3

## What's missing

None.

## Open questions

None.
