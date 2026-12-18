# Footer

The markup, classes, and tokens of a footer, and how to use and extend them in an app or a theme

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

The footer is built from Material 3 parts: a surface container with extra-large top corners, a [list](../list/overview.md) with leading icons, a [text button](../button/text.md), and a [connected button group](../button-group/connected.md) for Light, Auto, and Dark.

## Use the footer in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Read the `footer` global and the `organization` row. See [Data](data.md)
2. Render a `footer` element with `mo-footer` at the end of every page
3. Put the business's name and the text before the first heading in `mo-footer__name` and `mo-footer__text`
4. Render one `nav` for each heading with a list block in `text`, named by that heading with `aria-labelledby`, and each link in a `mo-list`
5. Add the cookie settings button only when the cookie banner has something to ask

## Use the footer in a theme

A theme changes the footer by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the colors and the shape the footer reads. It has no tokens of its own, so it follows the system tokens
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-sys-color-surface-container: #f3edf7;
  --mo-sys-color-on-surface: #1d1b20;
  --mo-sys-shape-corner-extra-large: 28px;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## What's missing

None.

## Open questions

None.
