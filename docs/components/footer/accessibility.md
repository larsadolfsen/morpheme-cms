# Footer

What a footer's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Landmarks:** the footer is the page's `contentinfo` landmark. Each link column is a `navigation` landmark named by its heading
- **Color scheme:** the buttons are one radio group named "Color scheme". The arrow keys move between them
- **Cookie settings:** the button shows only when the cookie banner is on and has something to ask

## Keep it when you extend it

A block or part built on the footer keeps these guarantees when it follows these rules:

1. Use a `footer` element, so the landmark comes with it
2. Name each link column with its heading, using `aria-labelledby`
3. Keep the color scheme buttons in one `radiogroup` named "Color scheme"
4. Make every link and button reachable with the keyboard, in reading order

```html
<footer class="mo-footer">
  <p class="mo-footer__name">Harbor Café</p>
  <p class="mo-footer__text">Coffee and lunch by the old harbor since 1998.</p>
  <ul class="mo-list">
    <li><a class="mo-list__item" href="tel:+4512345678"><svg aria-hidden="true">…</svg>+45 12 34 56 78</a></li>
  </ul>
  <nav aria-labelledby="footer-links">
    <p id="footer-links" class="mo-footer__heading">Practical information</p>
    <ul class="mo-list">
      <li><a class="mo-list__item" href="/delivery/">Delivery</a></li>
    </ul>
  </nav>
  <div class="mo-footer__bottom">
    <button type="button" class="mo-button mo-button--text">Cookie settings</button>
    <div class="mo-button-group mo-button-group--connected" role="radiogroup" aria-label="Color scheme">…</div>
  </div>
</footer>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
