# Dialog

What a dialog's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role:** a basic dialog has the `alertdialog` role and is described by its supporting text, so assistive technology can treat it as an alert. A full-screen dialog has the `dialog` role
- **Name and focus:** a modal dialog is named by its headline. The focus moves to its first control when it opens and back where it was when it closes
- **Keys:** Tab and Shift+Tab stay inside a modal dialog. Escape closes it. Space or Enter uses the button that has focus
- **Promotions:** a promotion opens by itself only once the page has loaded, and never while the cookie banner asks or another dialog is open. A closed promotion doesn't open again by itself. A button in one promotion that opens another closes the first one
- **Cookie banner:** its two answers are equally easy to reach and to read

## Keep it when you extend it

A block or part built on the dialog keeps these guarantees when it follows these rules:

1. Use the `alertdialog` role for a basic dialog and `dialog` for a full-screen dialog
2. Name the dialog with its headline
3. Keep the focus inside a modal dialog, close it with Escape, and return the focus
4. Never open a dialog over the cookie banner or another dialog
5. Give both answers of a choice the same weight

```html
<dialog class="mo-dialog" role="alertdialog" aria-labelledby="promo-title" aria-describedby="promo-text">
  <h2 id="promo-title" class="mo-dialog__headline">10% off your first order</h2>
  <p id="promo-text" class="mo-dialog__supporting-text">Sign up and save on your first order.</p>
  <div class="mo-dialog__actions">
    <a class="mo-button mo-button--filled" href="/shop/">Shop now</a>
  </div>
</dialog>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/dialogs/accessibility) of dialogs in Material 3

## What's missing

None.

## Open questions

None.
