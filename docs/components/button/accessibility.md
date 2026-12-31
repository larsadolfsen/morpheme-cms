# Button

What a button's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a button's name is its label. An icon in a button is decorative and has no name of its own
- **Link:** a button whose `target` is an address is a native link. It's one tab stop, Enter follows it, and Space scrolls the page
- **Action:** a button that acts on the page, like one that opens a promotion, is a `button` element. It's one tab stop, and Space or Enter activates it
- **Target size:** a button's target is at least 48 by 48 CSS pixels where there's room, and never overlaps the next button's target
- **Forced colors:** under `forced-colors: active`, every button keeps an edge in `ButtonBorder` and its label and icon in `ButtonText`, a disabled button uses `GrayText`, and the focus ring is `Highlight`

## Keep it when you extend it

A block built on the button keeps these guarantees when it follows these rules:

1. Use the button's classes and elements, so the roles and tab stops come with them
2. Give every button a visible label, or use an [icon button](../icon-button/accessibility.md) with a name
3. Use an `a` element for an address, and a `button` element to open a promotion or do something on the page, never a `div`
4. Keep the gap between buttons, so their targets don't overlap

```html
<a class="mo-button mo-button--filled" href="/buy/pro/">Buy Pro</a>
<button type="button" class="mo-button mo-button--outlined">No, thanks</button>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/buttons/accessibility) of buttons in Material 3

## What's missing

None.

## Open questions

None.
