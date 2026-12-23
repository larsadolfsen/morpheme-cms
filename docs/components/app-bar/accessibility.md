# App bar

What an app bar's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmarks:** the header is the page's `banner` landmark, and the main menu is a `navigation` landmark named "Main menu"
- **Current page:** the open page's link has `aria-current="page"`
- **Menu button:** its name is "Open menu", and `aria-expanded` gives the menu's state
- **Back arrow:** its name is "Back"
- **Keyboard:** Tab moves through the leading button, the headline, the links, and the trailing elements, in that order. Space or Enter uses the one that has focus

## Keep it when you extend it

A block or part built on the app bar keeps these guarantees when it follows these rules:

1. Use a `header` element, so the landmark comes with it
2. Name the menu's `nav` "Main menu", and mark the open page with `aria-current="page"`
3. Keep the menu button named "Open menu", with `aria-expanded`
4. Keep the leading button, the headline, the links, and the trailing elements in reading order

```html
<header class="mo-app-bar mo-app-bar--small">
  <a class="mo-app-bar__headline" href="/">Harbor Café</a>
  <nav aria-label="Main menu">
    <ul>
      <li><a href="/menu/" aria-current="page">Menu</a></li>
      <li><a href="/contact/">Contact</a></li>
    </ul>
  </nav>
  <div class="mo-app-bar__trailing">
    <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
  </div>
</header>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## What's missing

None.

## Open questions

None.
