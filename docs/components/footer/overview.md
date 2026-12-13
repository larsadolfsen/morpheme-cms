# Footer

The footer closes every page with the business's name, how to reach it, the site's practical links, and the cookie and color settings

- Ends every page of the site
- Stored once, as the `footer` global, with its links in `hasPart`
- Reads the business's name and contact details from the `organization` row
- Built only from Material 3 parts and their tokens

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WPFooter` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WPFooter` | schema.org, [WPFooter](https://schema.org/WPFooter) |
| `@id` | Always `footer`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `description` | A short text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `hasPart` | The link columns, each a `SiteNavigationElement` with `name` and `hasPart` | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-footer` |

## Example

The footer, as JSON in the `data` column of its row:

```json
{
  "@type": "WPFooter",
  "@id": "footer",
  "description": "Coffee and lunch by the old harbor since 1998.",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "g3f9",
      "name": "Practical information",
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n6d1",
          "name": "Delivery",
          "url": "/delivery/"
        },
        {
          "@type": "SiteNavigationElement",
          "@id": "n7p3",
          "name": "Privacy policy",
          "url": "/privacy/"
        }
      ]
    }
  ]
}
```

## Where Morpheme uses it

- **Site:** The footer ends every page.
- **Editor:** Globals › Footer shows a preview of the footer beside its form.

## Fields

The footer is a `WPFooter` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block. The business's name and contact details are on the [business's row](../../foundations/content-types.md#the-site-and-the-business), `organization`, not the footer's:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `description` | `WPFooter` | A short text under the business's name |
| `hasPart` | `WPFooter` | The link columns, each a `SiteNavigationElement` with a heading in `name` and its links in `hasPart` |
| `name` | `organization` | The business's name, as a headline |
| `address`, `telephone`, `email` | `organization` | How to reach the business, as a list with leading icons |

A page can put its own column in place of the links, like a post's related posts.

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

## Accessibility

- The footer is the page's `contentinfo` landmark. Each link column is a `navigation` landmark named by its heading.
- The color scheme buttons are one radio group named "Color scheme". The arrow keys move between them.
- "Cookie settings" shows only when the cookie banner is on and has something to ask.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every link and button in the footer.

## Deviations from Material 3

- Material 3 has no footer. Footer is Morpheme's own name. It's built only from Material 3 parts and their tokens.

## Read more

- [Content types](../../foundations/content-types.md#globals), for the globals
- [List](../list/overview.md) and [Button group](../button-group/overview.md), for the parts the footer is built from
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named

## What's missing

None.

## Open questions

None.
