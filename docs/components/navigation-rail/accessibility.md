# Navigation rail

What a navigation rail's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmark:** the rail is a `navigation` landmark with a name. The open destination has `aria-current`
- **Keyboard:** Tab or the arrow keys move between destinations, and Enter follows a link
- **Modal rail:** the focus starts on the first destination, stays in the rail, and goes back to the menu button when it closes. Escape closes it
- **Levels:** when a level opens, the focus moves to its first destination, and the back arrow's name says where it leads, like "Back to Main menu". A destination that opens a level says so in its name, like "Dinner, with sub-pages"
- **Text size:** labels stay whole at up to twice the text size
- **Forced colors:** under `forced-colors: active`, the selected destination shows with `Highlight`, since the active indicator's color is gone, and its icons use `ButtonText` and keep a focus ring in `Highlight`

## Keep it when you extend it

A block or part built on the navigation rail keeps these guarantees when it follows these rules:

1. Use a `nav` named by the menu's `name`, and mark the open destination with `aria-current`
2. Keep the focus in a modal rail, and return it to the menu button when it closes
3. Name the back arrow after where it leads
4. Say in a destination's name when it opens a level

```html
<nav class="mo-nav-rail mo-nav-rail--expanded" aria-label="Main menu">
  <a class="mo-nav-rail__item" href="/menu/" aria-current="page">Menu</a>
  <a class="mo-nav-rail__item" href="/contact/">Contact</a>
</nav>
```

## Left or right

- **Slide direction:** the modal rail slides in from the side it's on, and out the same way. With reduced motion on, it appears without sliding
- **Focus order:** the rail is placed after the menu button in the DOM on both sides, so the focus order doesn't change with the side
- **Same keys:** Escape closes it and the focus goes back to the menu button, on either side

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## What's missing

- How a destination that opens in a new tab says so to a screen reader

## Open questions

None.
