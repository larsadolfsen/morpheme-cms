# Snackbar

A snackbar confirms an action with a short message near the lower edge of the screen, like "Link copied"

- Use a snackbar for a short update about something that just happened
- A snackbar goes away on its own, unless it holds an action
- The site shows "Link copied" after the share row's copy button, and "Copied" after a [button](../button/overview.md) that copies a text
- The editor shows short messages in the text editor

## When to use a snackbar

1. Use a snackbar to confirm an action, such as copying a link
2. Use a [banner](../banner/overview.md) for a notice that stays at the top of every page
3. Use a [dialog](../dialog/overview.md) when the message needs an answer
4. Use text in the page when people need the message to stay

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Container | The surface of the snackbar |
| Supporting text | The message |
| Action | An optional text button, such as Undo |

## Example

The snackbar that confirms a copied link:

```html
<div class="mo-snackbar" popover="manual">
  <p class="mo-snackbar__supporting-text">Link copied</p>
</div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/snackbar/overview), [Specs](https://m3.material.io/components/snackbar/specs), [Guidelines](https://m3.material.io/components/snackbar/guidelines), and [Accessibility](https://m3.material.io/components/snackbar/accessibility) of snackbars in Material 3

## What's missing

None.

## Open questions

None.
