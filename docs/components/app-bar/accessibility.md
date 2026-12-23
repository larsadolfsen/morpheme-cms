# App bar

What an app bar's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmarks:** the header is the page's `banner` landmark, one for all its app bars, and a menu in it is a `navigation` landmark named by its menu, like "Main menu"
- **Current page:** the open page's link has `aria-current="page"`
- **Menu button:** its name is "Open menu", and `aria-expanded` gives the menu's state
- **Keyboard:** Tab moves through the app bars from top to bottom, and in each through the left, center, and right areas. Space or Enter uses the one that has focus
- **Text on color:** a `containerColor` comes with its content color, so its text stays readable

## Keep it when you extend it

A block or part built on the app bar keeps these guarantees when it follows these rules:

1. Use one `header` element for the whole header, so the landmark comes with it
2. Name a menu's `nav` by its menu, and mark the open page with `aria-current="page"`
3. Keep the menu button named "Open menu", with `aria-expanded`
4. Keep the left, center, and right areas in reading order

```html
<header>
  <div class="mo-app-bar mo-app-bar--small">
    <div class="mo-app-bar__leading">
      <a class="mo-app-bar__headline" href="/">Harbor Café</a>
    </div>
    <div class="mo-app-bar__center">
      <nav aria-label="Main menu">
        <ul>
          <li><a href="/menu/" aria-current="page">Menu</a></li>
          <li><a href="/contact/">Contact</a></li>
        </ul>
      </nav>
    </div>
    <div class="mo-app-bar__trailing">
      <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
    </div>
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
