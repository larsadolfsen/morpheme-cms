# Navigation drawer

Navigation drawers let people switch between UI views on larger devices.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement`, on the menu and on each item | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | A short ID from the editor, like `g1h2`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `name` | The menu's name, like `Main menu`. On an item: its label | schema.org, [Thing](https://schema.org/Thing) |
| `url` | On an item: a path, like `/menu/` | schema.org, [Thing](https://schema.org/Thing) |
| `hasPart` | The items, in order. On an item: its sub-pages | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-drawer` |
| Variant classes | Standard navigation drawer: `mo-is-standard`<br>Modal navigation drawer: `mo-is-modal` |
| Tokens | `--mo-comp-navigation-drawer-*` |

## Example

The main menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "g2m5",
  "name": "Main menu",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "n1k4",
      "name": "Menu",
      "url": "/menu/",
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n2r7",
          "name": "Lunch",
          "url": "/menu/lunch/"
        }
      ]
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n3c9",
      "name": "Contact",
      "url": "/contact/"
    }
  ]
}
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/navigation-drawer/overview):

- Use a standard navigation drawer at the expanded, large, and extra-large breakpoints.
- Use a modal navigation drawer at the compact and medium breakpoints.
- Put the most frequent destinations at the top, and group related destinations.
- Material 3 Expressive no longer recommends the navigation drawer, and points to the expanded navigation rail.

## Variants

| Variant |
| :--- |
| [Standard navigation drawer](standard.md) |
| [Modal navigation drawer](modal.md) |

## Where Morpheme uses it

- **Site:** A modal navigation drawer shows the main menu on a narrow screen, or when the menu doesn't fit in the [app bar](../app-bar/overview.md). It opens from the side the menu button is on.
- **Editor:** A navigation drawer holds the editor's main navigation: standard on a wide screen, and modal on a narrow one.

## Fields

The main menu is a `SiteNavigationElement` global, and each of its items is a `SiteNavigationElement` too. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `SiteNavigationElement` | The menu's name, read by screen readers. On an item: its label |
| `url` | An item | The page the item opens |
| `hasPart` | The menu, or an item | The menu's items, in order. On an item: its sub-pages |

The mobile menu, the bar of links under the header on a phone, is a second `SiteNavigationElement` with the same fields. [Tabs](../tabs/overview.md) shows it.

## Markup

The menu is a `nav` element with a list of links. Sub-pages are a list inside their item:

```html
<nav aria-label="Main menu">
  <ul>
    <li><a class="mo-navigation-drawer__item" href="/menu/">Menu</a></li>
  </ul>
</nav>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The menu is a `navigation` landmark, named by its `name`.
- The open page's link has `aria-current="page"`.
- Tab moves through the destinations. Enter follows a link.
- In the modal drawer, the focus starts on the first destination, stays in the drawer, and goes back to the menu button when it closes.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Deviations from Material 3

None.

## Read more

- [App bar](../app-bar/overview.md), for the header that opens the drawer
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-drawer/overview), [Specs](https://m3.material.io/components/navigation-drawer/specs), [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines), and [Accessibility](https://m3.material.io/components/navigation-drawer/accessibility) of navigation drawers in Material 3

## Notes

- Material 3 no longer recommends the navigation drawer in the Expressive update, and points to the expanded navigation rail instead ([Specs](https://m3.material.io/components/navigation-drawer/specs)). The site keeps the modal drawer for its menu.
- The code stores the menu in the site's settings as `nav`, items with `label`, `href`, and `children` (`site/site.ts`, `site/header.mjs`), not as a `SiteNavigationElement`.

## Open questions

These aren't decided yet:

- Whether a menu item points to its page by `@id`, like an [entry](../../foundations/data-model.md#references), instead of by `url`.
