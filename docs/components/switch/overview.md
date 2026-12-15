# Switch

A switch turns a setting on or off at once

- Use a switch for a setting that takes effect as soon as it changes
- A switch has two states, on and off
- A switch sets the value of a setting, and the site does not store it on its own
- The editor uses switches for settings like the main menu or an app

## When to use a switch

1. Use a switch for one setting that is on or off and applies at once
2. Use a [checkbox](../checkbox/overview.md) for a choice that applies when a form is sent
3. Use a [radio button](../radio-button/overview.md) to pick one of several options
4. Use a [button](../button/overview.md) for an action, not a setting

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Track | The bar that shows whether the setting is on |
| Handle | The circle that moves along the track |
| Label | The text beside the switch. A click on it changes the switch |

## Example

A switch for the main menu:

```html
<label class="mo-switch">
  <input type="checkbox" role="switch" checked>
  Show the main menu
</label>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/switch/overview), [Specs](https://m3.material.io/components/switch/specs), [Guidelines](https://m3.material.io/components/switch/guidelines), and [Accessibility](https://m3.material.io/components/switch/accessibility) of switchs in Material 3

## What's missing

None.

## Open questions

None.
