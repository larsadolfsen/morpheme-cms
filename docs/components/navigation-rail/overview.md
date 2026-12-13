# Navigation rail

A navigation rail holds the main destinations in a column at the side of the screen: the site's main menu, and the editor's navigation

- Two variants: collapsed, expanded
- On the site: the main menu on a narrow screen, as a modal expanded rail, stored once as the `menu` global
- In the editor: the main navigation on medium and wide screens
- On a narrow screen it can become a [navigation bar](../navigation-bar/overview.md)
- Its menu button expands it

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `SiteNavigationElement` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `SiteNavigationElement`, on the menu and on each item | schema.org, [SiteNavigationElement](https://schema.org/SiteNavigationElement) |
| `@id` | Always `menu`, because a site has one. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `name` | The menu's name, like `Main menu`. On an item: its label | schema.org, [Thing](https://schema.org/Thing) |
| `icon` | On an item: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `restaurant`. The collapsed rail and the navigation bar show it | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `url` | On an item: a path, like `/menu/` | schema.org, [Thing](https://schema.org/Thing) |
| `hasPart` | The items, in order. On an item: its sub-pages | schema.org, [CreativeWork](https://schema.org/CreativeWork) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-rail` |
| Variant classes | Collapsed navigation rail: `mo-is-collapsed`<br>Expanded navigation rail: `mo-is-expanded`<br>Modal, over the page: `mo-is-modal` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-collapsed-*`, `--mo-comp-nav-rail-item-*`, `--mo-comp-nav-rail-expanded-*` |

## Example

The main menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "menu",
  "name": "Main menu",
  "hasPart": [
    {
      "@type": "SiteNavigationElement",
      "@id": "n1k4",
      "name": "Menu",
      "icon": "restaurant",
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
      "icon": "call",
      "url": "/contact/"
    }
  ]
}
```

## Variants

| Variant |
| :--- |
| [Collapsed navigation rail](collapsed.md) |
| [Expanded navigation rail](expanded.md) |

## Where Morpheme uses it

- **Site:** A modal expanded navigation rail shows the main menu on a narrow screen, or when the menu doesn't fit in the [app bar](../app-bar/overview.md). It opens over the page from the side the menu button is on. The site setting `mobileNavigation` can show the menu in a [navigation bar](../navigation-bar/overview.md) on a narrow screen instead.
- **Editor:** A navigation rail holds the editor's main navigation: collapsed on a medium screen and expanded on a wide one. Its menu button expands it. On a narrow screen, the rail becomes a [navigation bar](../navigation-bar/overview.md).

## Fields

The main menu is a `SiteNavigationElement` global, and each of its items is a `SiteNavigationElement` too. [Content types](../../foundations/content-types.md#globals) describes the globals. Each global is one row, with its `@type` in the `type` column, like a page or a block:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `SiteNavigationElement` | The menu's name, read by screen readers. On an item: its label |
| `icon` | An item | The item's icon in the collapsed rail and the navigation bar |
| `url` | An item | The page the item opens |
| `hasPart` | The menu, or an item | The menu's items, in order. On an item: its sub-pages |

The mobile menu, the bar of links under the header on a phone, is a second `SiteNavigationElement` with the same fields. [Tabs](../tabs/overview.md) shows it.

## Markup

A navigation rail is a `nav` element. Its menu button has `aria-expanded`, and each destination is a link:

```html
<a class="mo-navigation-rail__item" href="/editor/media/"><span class="mo-icon" aria-hidden="true">image</span>Media</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The rail is a `navigation` landmark with a name. The open destination has `aria-current`.
- Tab or the arrow keys move between destinations, and Enter follows a link.
- The site's menu is a `navigation` landmark, named by its `name`.
- In the modal rail, the focus starts on the first destination, stays in the rail, and goes back to the menu button when it closes.
- Labels stay whole at up to twice the text size.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Read more

- [App bar](../app-bar/overview.md), for the header that opens the menu
- [Navigation bar](../navigation-bar/overview.md), for the menu on a narrow screen
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-rail/overview), [Specs](https://m3.material.io/components/navigation-rail/specs), [Guidelines](https://m3.material.io/components/navigation-rail/guidelines), and [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## What's missing

- The full markup and tokens of the modal expanded rail, on the [expanded navigation rail](expanded.md) page.

## Open questions

- Does a menu item point to its page by `@id`, like an [entry](../../foundations/data-model.md#references), instead of by `url`?
