# Button group

What a button group's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Group:** the group has the `group` role and is named by the heading right above the block, with `aria-labelledby`. It isn't a tab stop
- **Link:** a button that opens an address is a native link and its own tab stop. Enter follows it, and Space scrolls the page: a native link keeps the browser's and the screen reader's own behavior
- **Action:** a button that opens a promotion or copies a text is a `button` element and its own tab stop. Space or Enter activates it
- **Name:** a button's name is its label, from the `item`'s `name`
- **Target size:** a button's target grows to 48 by 48 CSS pixels where there's room, and never overlaps the next button's target

## Keep it when you extend it

A block built on the button group keeps these guarantees when it follows these rules:

1. Use the button group's classes and elements, so the roles and tab stops come with them
2. Name the group with the heading right above the block
3. Give every button a label, or an icon button a name
4. Keep the gap between buttons, so their targets don't overlap

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-button-group--standard">
  <a class="mo-button mo-button--filled" href="/get-started/">Get started</a>
  <a class="mo-button mo-button--outlined" href="/pricing/">Pricing</a>
</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/button-groups/accessibility) of button groups in Material 3

## What's missing

None.

## Open questions

None.
