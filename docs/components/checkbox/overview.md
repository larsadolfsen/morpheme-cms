# Checkbox

A checkbox turns one choice on or off, like a cookie category

- Use a checkbox for a choice that is on or off, or to pick several from a list
- Each checkbox is independent, so ticking one never clears another
- A checkbox is part of a form or a setting, and the site does not store it
- The cookie banner uses checkboxes for the cookie categories
- A [check list](../list/overview.md#a-checklist) in a page's text shows a checkbox before each item. It only shows what the writer typed, so it has no label to click, and a visitor can't change it

## When to use a checkbox

1. Use a checkbox to pick none, one, or several options from a list, such as cookie categories
2. Use a [radio button](../radio-button/overview.md) to pick exactly one option from a few
3. Use a [switch](../switch/overview.md) for a setting that takes effect at once
4. Use a [chip](../chip/overview.md) for a filter that shows its choice as a tag

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Container | The box that shows whether the choice is on |
| Icon | The check mark, or a dash for a mixed choice |
| Label | The text beside the box. A click on it changes the checkbox |

## Example

A checkbox for the statistics cookies in the cookie banner:

```html
<label class="mo-checkbox">
  <input type="checkbox" name="statistics">
  Statistics
</label>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/checkbox/overview), [Specs](https://m3.material.io/components/checkbox/specs), [Guidelines](https://m3.material.io/components/checkbox/guidelines), and [Accessibility](https://m3.material.io/components/checkbox/accessibility) of checkboxes in Material 3

## What's missing

None.

## Open questions

None.
