# Tabs

What a tabs's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Link tabs:** they are a `navigation` landmark named by the menu's `name`. Tab moves between them, and Enter follows one
- **View tabs:** they are buttons in a `tablist` focus group, with a `tabpanel` for each. The arrow keys move between tabs and choose one as the focus arrives, unless showing the panel is slow or has side effects, and then Space or Enter chooses it. The focus always enters on the selected tab, and find in page opens the panel that has the text and selects its tab
- **Text size:** tabs that scroll sideways keep each label whole, so a larger text size never cuts a label

## Keep it when you extend it

A block or part built on the tabs keeps these guarantees when it follows these rules:

1. Use a `nav` for tabs that open pages, and mark the open page with `aria-current="page"`
2. Use a `focusgroup="tablist nomemory"` of buttons, and a `tabpanel` named by its tab for each, for tabs that switch views
3. Keep every label whole when the row scrolls sideways

```html
<nav class="mo-tabs mo-tabs--primary" aria-label="Mobile menu">
  <a href="/menu/" aria-current="page">Menu</a>
  <a href="/contact/">Contact</a>
</nav>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/tabs/accessibility) of tabses in Material 3

## What's missing

None.

## Open questions

None.
