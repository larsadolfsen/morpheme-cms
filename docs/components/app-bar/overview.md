# App bar

App bars are placed at the top of the screen to help people navigate through a product.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `WPHeader` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `WPHeader` | schema.org, [WPHeader](https://schema.org/WPHeader) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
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
  "@id": "g1h2",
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

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/app-bars/overview):

- Describe the current page and give one or two essential actions.
- Use a toolbar, not the app bar, for the page's own actions.
- When the page scrolls, fill the app bar with a color that separates it from the content.

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Search app bar](search.md) | `SearchAppBar` |
| [Small app bar](small.md) | `SmallAppBar` |
| [Medium flexible app bar](medium-flexible.md) | `MediumFlexibleAppBar` |
| [Large flexible app bar](large-flexible.md) | `LargeFlexibleAppBar` |

The header is a global, a `WPHeader`. Its `componentType` says which app bar shows it.

## Where Morpheme uses it

- **Site:** The app bar is the header on every page. On a wide screen it shows the [main menu](../navigation-drawer/overview.md#fields) as links, and an item with sub-pages opens them in a [menu](../menu/overview.md). On a narrow screen, or when the links don't fit, a menu button opens the menu in a modal navigation drawer.
- **Editor:** An app bar holds each screen's title and actions.

## Fields

The header is a `WPHeader` global. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `componentType` | `WPHeader` | The app bar variant |
| `potentialAction` | `WPHeader` | The header's button, at the end of the bar and at the bottom of the navigation drawer |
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
- The menu button's name is "Open menu", and `aria-expanded` gives the drawer's state.
- Tab moves through the title, the links, and the actions, in that order. Space or Enter activates the focused one.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every link and button in the header.

## Deviations from Material 3

None.

## Read more

- [Navigation drawer](../navigation-drawer/overview.md), for the main menu's data
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/app-bars/overview), [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), and [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## Notes

- The code stores the header in `src/data/header.json`, with `button`, `phone`, and `menuSide` (`site/header.mjs`), not as a `WPHeader`.
- The code draws the header with `mo-top-app-bar`, Material 3's old name, not `mo-app-bar` (`theme/ui/TopAppBar.tsx`, `theme/components/Header.astro`).
- The base theme draws only the small app bar. The other variants are Material 3's and not built yet.

## Open questions

These aren't decided yet:

- How the header stores its phone number button and the side its menu button sits on. Today they're `phone` and `menuSide` in `src/data/header.json`.
