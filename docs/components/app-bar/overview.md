# App bar

The app bar is the header of every page, with the site's name, its main menu, and a button

- The header on every page of the site
- Four variants: small, medium flexible, large flexible, search
- Stored once, as the `header` global
- On a narrow screen, a menu button opens the main menu in a modal navigation rail

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Search app bar](search.md) | `SearchAppBar` |
| [Small app bar](small.md) | `SmallAppBar` |
| [Medium flexible app bar](medium-flexible.md) | `MediumFlexibleAppBar` |
| [Large flexible app bar](large-flexible.md) | `LargeFlexibleAppBar` |

The header is a global, a `WPHeader`. Its `componentType` says which app bar shows it.

## Where Morpheme uses it

- **Site:** The app bar is the header on every page. On a wide screen it shows the [main menu](../navigation-rail/data.md#fields) as links, and an item with sub-pages opens them in a [menu](../menu/overview.md). On a narrow screen, or when the links don't fit, a menu button opens the menu in a modal expanded [navigation rail](../navigation-rail/overview.md). The site setting `mobileNavigation` can show the [mobile menu](../tabs/overview.md) as tabs under the header instead.
- **Editor:** An app bar holds each screen's title and actions.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail](../navigation-rail/overview.md), for the main menu's data
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/app-bars/overview), [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), and [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## What's missing

- A Search block for the header, once the header has an editor of its own.

## Open questions

None.
