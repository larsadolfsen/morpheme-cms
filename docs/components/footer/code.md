# Footer

The markup, classes, and tokens of a footer, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-footer` |
| Parts | `mo-footer__content`, `mo-footer__grid`, `mo-footer__about`, `mo-footer__mark`, `mo-footer__name`, `mo-footer__text`, `mo-footer__columns`, `mo-footer__column`, `mo-footer__heading`, `mo-footer__bottom`, `mo-footer__legal`, `mo-footer__settings` |
| Token for the room at the end of the last row | `--mo-comp-fab-room` |

## Markup

The footer is a `footer` element, so it's the page's `contentinfo` landmark. Each link column is a `nav` named by its heading. The lists and buttons in it are the blocks' own markup, so a site that rearranges the blocks rearranges the footer:

```html
<footer class="mo-footer">
  <div class="mo-footer__content">
    <div class="mo-footer__grid">
      <div class="mo-footer__about">
        <span class="mo-logo-mark mo-footer__mark" aria-hidden="true"></span>
        <p class="mo-footer__name">Harbor Café</p>
        <div class="mo-footer__text"><p>Coffee and lunch by the old harbor since 1998.</p></div>
        <ul class="mo-list">
          <li><a class="mo-list__item-container" href="tel:+4512345678">…+45 12 34 56 78…</a></li>
        </ul>
      </div>
      <div class="mo-footer__columns">
        <nav class="mo-footer__column" aria-labelledby="footer-column-0">
          <p class="mo-footer__heading" id="footer-column-0">Practical information</p>
          <ul class="mo-list">
            <li><a class="mo-list__item-container" href="/delivery/">…Delivery…</a></li>
          </ul>
        </nav>
      </div>
    </div>
    <div class="mo-footer__bottom">
      <div class="mo-footer__legal">
        <div class="mo-block-buttons"><a class="mo-button mo-button--text" href="/privacy-policy/">Privacy policy</a></div>
      </div>
      <div class="mo-footer__settings">
        <span>© 2026 Harbor Café</span>
        <div class="mo-row mo-row-wrap">
          <button type="button" class="mo-button mo-button--text">Cookie settings</button>
          <div class="mo-button-group mo-button-group--connected" role="radiogroup" aria-label="Color scheme">…</div>
        </div>
      </div>
    </div>
  </div>
</footer>
```

The footer is built from Material 3 parts: a surface container with extra-large top corners, [list](../list/overview.md) blocks, [text buttons](../button/text.md) in a buttons block, and a [connected button group](../button-group/connected.md) for Light, Auto, and Dark.

## Use the footer in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Read the `footer` global and the `organization` row. See [Data](data.md)
2. Render the Markdown of `text` as HTML, and split it at its headings and its last `<hr>`: the HTML before the first heading is the lead, each heading with what follows it is a column, and the HTML after the last `<hr>` is the bottom row
3. Render a `footer` element with `mo-footer` at the end of every page
4. Put the business's name and the lead in `mo-footer__name` and `mo-footer__text`
5. Render each column as a `nav` named by its heading with `aria-labelledby`, and draw its blocks like the blocks of a page
6. Draw the bottom row's blocks in `mo-footer__legal`
7. Add the cookie settings button only when the cookie banner has something to ask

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

## Build a block on the footer

A page can add a column after the footer's own by putting content in the slot `footer-column`, which the footer draws as one more `mo-footer__column`. A blog post's related posts are one example.

```astro
<Layout>
  <nav slot="footer-column" class="mo-footer__column" aria-labelledby="footer-related">
    <p class="mo-footer__heading" id="footer-related">Related posts</p>
    <!-- the page's own list block -->
  </nav>
</Layout>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## What's missing

None.

## Open questions

None.
