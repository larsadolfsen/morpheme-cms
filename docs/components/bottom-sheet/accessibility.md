# Bottom sheet

What a bottom sheet's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Modal:** a modal bottom sheet has the `dialog` role, named by its headline. The focus moves into it when it opens and back when it closes, and Escape closes it
- **Drag handle:** the drag handle is the only labeled part of the sheet's frame. Its role is `button`, and Space or Enter changes the sheet's height
- **Standard:** a standard bottom sheet, like a promotion with only buttons, doesn't take the focus, and the keyboard reaches it after the page's content

## Keep it when you extend it

A block or part built on the bottom sheet keeps these guarantees when it follows these rules:

1. Use a `dialog` named by its headline for a modal bottom sheet, and move the focus in and back
2. Give the drag handle a name and make it a `button`
3. Put a standard bottom sheet after the page's content in the source
4. Close a modal sheet with Escape

```html
<dialog class="mo-sheet mo-sheet--bottom mo-sheet--modal" aria-labelledby="promo-title">
  <button type="button" class="mo-sheet__drag-handle" aria-label="Resize"></button>
  <h2 id="promo-title">10% off your first order</h2>
  <p>Sign up and save on your first order.</p>
  <a class="mo-button mo-button--filled" href="/shop/">Shop now</a>
</dialog>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility) of bottom sheets in Material 3

## What's missing

None.

## Open questions

None.
