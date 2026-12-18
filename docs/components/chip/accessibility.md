# Chip

What a chip's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a chip's name is its label. A remove button has its own name, like "Remove vegan"
- **Role:** chips have the `button` role, and a set where only one can be chosen uses the radio role. A link chip keeps the link role
- **Keys:** Tab moves to the chips, and Space or Enter activates or chooses one
- **Outline:** the base theme draws a chip's outline in the outline color role, not outline variant, so the label and the outline stand out from the page by a contrast of 3:1 or more
- **Forced colors:** under `forced-colors: active`, a chip keeps its edge in `ButtonBorder`, a selected chip shows its check icon and a `Highlight` edge, and a disabled chip uses `GrayText`

## Keep it when you extend it

A block or part built on the chip keeps these guarantees when it follows these rules:

1. Use a `button` for each chip, or a link when it opens a page
2. Name the set of chips with `role="group"` and a label
3. Set `aria-pressed` on a filter chip
4. Give a remove button its own name, like "Remove vegan"

```html
<div class="mo-chip-set" role="group" aria-label="Tags">
  <button class="mo-chip mo-chip--filter" type="button" aria-pressed="true">recipes</button>
  <button class="mo-chip mo-chip--filter" type="button" aria-pressed="false">vegan</button>
</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/chips/accessibility) of chips in Material 3

## What's missing

None.

## Open questions

None.
