# Split button

What a split button's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Names:** the leading button's name is its label. The trailing button's name says that it opens more choices, like "More ways to publish", and `aria-expanded` gives its state
- **Keys:** Tab moves between the two buttons. Space or Enter uses the one that has focus

## Keep it when you extend it

A split button you build keeps these guarantees when it follows these rules:

1. Use the split button's classes and elements, so the roles and tab stops come with them
2. Name the trailing button after what its menu holds, never "menu" or "arrow"
3. Update `aria-expanded` when the menu opens or closes
4. Keep two tab stops, one for each button

```html
<button type="button" class="mo-button mo-button--filled mo-split-button__trailing" aria-label="More ways to publish" aria-expanded="false" aria-controls="publish-menu">
  <svg aria-hidden="true">…</svg>
</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/split-button/accessibility) of split buttons in Material 3

## What's missing

None.

## Open questions

None.
