# Navigation bar

What a navigation bar's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmark:** the bar is a `navigation` landmark with a name. The open destination has `aria-current="page"`
- **Labels:** every destination has a label of one or two words, in both layouts. A label is never left out, and it doesn't wrap or shrink to fit
- **Keyboard:** Tab moves between destinations, and Enter follows a link. The focus starts on the first destination
- **Open destination:** it shows a filled icon, a bold label, and the active indicator, so color isn't the only sign. Icons keep a 3:1 contrast ratio with the container
- **Text size:** the bar grows taller for larger text and keeps its padding. Labels stay whole at up to twice the text size, and may wrap
- **Scrolling:** a bar that hides on scroll stays visible when a screen reader is on
- **Re-selecting:** choosing the open destination scrolls to the top of its page
- **Forced colors:** under `forced-colors: active`, the open destination shows with `Highlight`, since the active indicator's color is gone, and its icons use `ButtonText` and keep a focus ring in `Highlight`

## Keep it when you extend it

A block or part built on the navigation bar keeps these guarantees when it follows these rules:

1. Use a `nav` with a name, and mark the open destination with `aria-current="page"`
2. Give every destination an icon and a label. When the label alone is ambiguous, make the accessible name more descriptive, like "Music library" for a destination labeled Library
3. Put the count of a badge in the destination's name, like "Cart, 3 items"
4. Keep three to five destinations, in a fixed order

```html
<nav class="mo-nav-bar mo-nav-bar--vertical" aria-label="Shop">
  <a class="mo-nav-bar__item" href="/shop/" aria-current="page">
    <span class="mo-nav-bar__indicator">
      <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg></span>
      <span class="mo-nav-bar__label">Home</span>
    </span>
  </a>
  <a class="mo-nav-bar__item" href="/cart/">
    <span class="mo-nav-bar__indicator">
      <span class="mo-nav-bar__icon"><svg aria-hidden="true">…</svg></span>
      <span class="mo-nav-bar__label">Cart</span>
    </span>
  </a>
</nav>
```

## Covered by other pages

- **Bar covered:** a dialog, a bottom sheet, or the on-screen keyboard may cover the bar for a moment, and no screen covers it for good
- **Contrast and focus indicators:** see [Accessibility](../../foundations/accessibility.md)

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) of navigation bars in Material 3

## What's missing

None.

## Open questions

None.
