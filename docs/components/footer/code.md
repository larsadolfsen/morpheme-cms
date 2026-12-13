# Footer

The markup, classes, and tokens of a footer

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-footer` |

## Markup

The footer is a `footer` element, so it's the page's `contentinfo` landmark. Each link column is a `nav` named by its heading:

```html
<footer class="mo-footer">
  <p class="mo-footer__name">Harbor Café</p>
  <p class="mo-footer__text">Coffee and lunch by the old harbor since 1998.</p>
  <ul class="mo-list">
    <li><a class="mo-list__item" href="tel:+4512345678"><span class="mo-icon" aria-hidden="true">call</span>+45 12 34 56 78</a></li>
  </ul>
  <nav aria-labelledby="footer-links">
    <p id="footer-links" class="mo-footer__heading">Practical information</p>
    <ul class="mo-list">
      <li><a class="mo-list__item" href="/delivery/">Delivery</a></li>
    </ul>
  </nav>
  <div class="mo-footer__bottom">
    <button type="button" class="mo-button mo-is-text">Cookie settings</button>
    <div class="mo-button-group mo-is-connected" role="radiogroup" aria-label="Color scheme">…</div>
  </div>
</footer>
```

The footer is built from Material 3 parts: a surface container with extra-large top corners, a [list](../list/overview.md) with leading icons, a [text button](../button/text.md), and a [connected button group](../button-group/connected.md) for Light, Auto, and Dark.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## What's missing

None.

## Open questions

None.
