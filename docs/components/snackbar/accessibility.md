# Snackbar

What a snackbar's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Reading:** `ariaNotify()` reads the snackbar's text when it appears, with "Actions available" after it when it has an action, and the focus doesn't move. The snackbars share one `region` named "Notifications"
- **Action:** a snackbar with an action stays until it's dismissed or the action is used, so there's time to reach it. Escape dismisses a focused snackbar
- **Time:** the site's snackbar gives enough time to read its links before it closes

## Keep it when you extend it

A block or part built on the snackbar keeps these guarantees when it follows these rules:

1. Put it in the Notifications `region`, and read its text with `ariaNotify()`, so it is read without moving the focus
2. Keep a snackbar with an action open until it is dismissed or the action is used
3. Give the message enough time to be read
4. Let Escape dismiss a focused snackbar

```html
<div class="mo-snackbar" popover="manual">
  <p class="mo-snackbar__supporting-text">Link copied</p>
</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/snackbar/accessibility) of snackbars in Material 3

## What's missing

None.

## Open questions

None.
