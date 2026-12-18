# Side sheet

What a side sheet's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Standard:** a standard side sheet is a `complementary` landmark named by its heading
- **Modal:** a modal side sheet has the `dialog` role, named by its title. The focus moves into it when it opens and back when it closes
- **Keys:** Tab moves through its content, and Space or Enter presses the button or link that has focus

## Keep it when you extend it

A block or part built on the side sheet keeps these guarantees when it follows these rules:

1. Use an `aside` named by its heading for a standard side sheet, so the landmark comes with it
2. Use a `dialog` named by its title for a modal side sheet, and move the focus in and back
3. Give a modal side sheet a close button with a name
4. Keep the order of the content as the order of the keys

```html
<aside class="mo-sheet mo-sheet--side mo-sheet--standard" aria-labelledby="side-heading">
  <h2 id="side-heading">Opening hours</h2>
  <ul class="mo-list">…</ul>
</aside>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/side-sheets/accessibility) of side sheets in Material 3

## What's missing

None.

## Open questions

None.
