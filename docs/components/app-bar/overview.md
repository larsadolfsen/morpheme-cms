# App bar

The app bar is the header of every page, with the site's name, its main menu, and a button

- The header on every page of the site
- Four variants: small, medium flexible, large flexible, search
- Stored once, as the `header` global
- On a narrow screen, a menu button opens the main menu in a modal navigation rail

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WPHeader` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WPHeader` | schema.org, [WPHeader](https://schema.org/WPHeader) |
| `@id` | Always `header`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `SearchAppBar`, `SmallAppBar`, `MediumFlexibleAppBar`, or `LargeFlexibleAppBar` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `potentialAction` | The header's button: one action with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-app-bar` |
| Variant classes | Search app bar: `mo-is-search`<br>Small app bar: `mo-is-small`<br>Medium flexible app bar: `mo-is-medium-flexible`<br>Large flexible app bar: `mo-is-large-flexible` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-search-bar-*`, `--mo-comp-app-bar-small-*`, `--mo-comp-app-bar-medium-flexible-*`, `--mo-comp-app-bar-large-flexible-*` |

## Example

The header, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "potentialAction": [
    {
      "name": "Book a table",
      "target": "/book/",
      "componentType": "FilledButton"
    }
  ]
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Search app bar](search.md) | `SearchAppBar` |
| [Small app bar](small.md) | `SmallAppBar` |
| [Medium flexible app bar](medium-flexible.md) | `MediumFlexibleAppBar` |
| [Large flexible app bar](large-flexible.md) | `LargeFlexibleAppBar` |

The header is a global, a `WPHeader`. Its `componentType` says which app bar shows it.

## Where Morpheme uses it

- **Site:** The app bar is the header on every page. On a wide screen it shows the [main menu](../navigation-rail/overview.md#fields) as links, and an item with sub-pages opens them in a [menu](../menu/overview.md). On a narrow screen, or when the links don't fit, a menu button opens the menu in a modal expanded [navigation rail](../navigation-rail/overview.md), unless the site shows it in a [navigation bar](../navigation-bar/overview.md).
- **Editor:** An app bar holds each screen's title and actions.

## Fields

The header is a `WPHeader` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPHeader` | The app bar variant |
| `potentialAction` | `WPHeader` | The header's button, at the end of the bar and at the bottom of the navigation rail |
| `name` | The site | The title, a link to the home page, beside the site's logo |

## Markup

The header is a `header` element, so it's the page's banner landmark. The main menu inside it is a `nav` element:

```html
<header class="mo-app-bar mo-is-small">
  <a class="mo-app-bar__title" href="/">Harbor Café</a>
  <nav aria-label="Main menu">
    <ul>
      <li><a href="/menu/" aria-current="page">Menu</a></li>
      <li><a href="/contact/">Contact</a></li>
    </ul>
  </nav>
  <div class="mo-app-bar__trailing">
    <a class="mo-button" href="/book/">Book a table</a>
  </div>
</header>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The header is the page's `banner` landmark, and the main menu is a `navigation` landmark named "Main menu".
- The open page's link has `aria-current="page"`.
- The menu button's name is "Open menu", and `aria-expanded` gives the menu's state.
- Tab moves through the title, the links, and the actions, in that order. Space or Enter uses the one that has focus.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every link and button in the header.

## Read more

- [Navigation rail](../navigation-rail/overview.md), for the main menu's data
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/app-bars/overview), [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), and [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## What's missing

None.

## Open questions

- How does the header store its phone number button and the side its menu button sits on?
