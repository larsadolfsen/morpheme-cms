# App bar

An app bar sits at the top of the screen with the site's name, its menu, and one or two actions, in one of four variants: search, small, medium flexible, or large flexible.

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

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Search app bar](search.md) | `SearchAppBar` |
| [Small app bar](small.md) | `SmallAppBar` |
| [Medium flexible app bar](medium-flexible.md) | `MediumFlexibleAppBar` |
| [Large flexible app bar](large-flexible.md) | `LargeFlexibleAppBar` |

The header is a global, a `WPHeader`. Its `componentType` says which app bar shows it.

## Where Morpheme uses it

- On the site: the header on every page. On a wide screen it shows the [main menu](../navigation-drawer/overview.md#fields) as links, and an item with sub-pages opens them in a [menu](../menu/overview.md). On a narrow screen, or when the links don't fit, a menu button opens the menu in a modal navigation drawer
- In the editor: the top of each screen, with the screen's title and its actions

## Fields

The header is a `WPHeader` global. Globals are described in [Content types](../../foundations/content-types.md#globals). Each global is one row, with its `@type` in the `type` column, like a page or a block:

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

- The header is the page's `banner` landmark, and the main menu is a `navigation` landmark named "Main menu"
- The open page's link has `aria-current="page"`
- The menu button's name is "Open menu", and `aria-expanded` gives the drawer's state
- Tab moves through the title, the links, and the actions, in that order. Space or Enter activates the focused one
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every link and button in the header

## Deviations from Material 3

None.

## Read more

- [Navigation drawer](../navigation-drawer/overview.md), for the main menu's data
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/app-bars/overview), [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), and [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## Notes

- The code stores the header in `src/data/header.json`, with `button`, `phone`, and `menuSide` (`site/header.mjs`), not as a `WPHeader`
- The code draws the header with `mo-top-app-bar`, Material 3's old name, not `mo-app-bar` (`theme/ui/TopAppBar.tsx`, `theme/components/Header.astro`)
- Not decided: how the header stores its phone number button and the side its menu button sits on. Today they're `phone` and `menuSide` in `src/data/header.json`
- The base theme draws only the small app bar. The other variants are Material 3's and not built yet
