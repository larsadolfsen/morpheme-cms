# Navigation rail

A navigation rail holds the main destinations in a column at the side of the screen: the site's main menu, and the editor's navigation

- Two variants: collapsed, expanded
- On the site: the main menu on a narrow screen, as a modal expanded rail, stored once as the `menu` global
- In the editor: the main navigation on medium and wide screens
- On a narrow screen it can become a [navigation bar](../navigation-bar/overview.md)
- Its menu button expands it
- Morpheme has no navigation drawer: the expanded navigation rail takes its place

## Variants

| Variant |
| :--- |
| [Collapsed navigation rail](collapsed.md) |
| [Expanded navigation rail](expanded.md) |

## Where Morpheme uses it

- **Site:** A modal expanded navigation rail shows the main menu on a narrow screen, or when the menu doesn't fit in the [app bar](../app-bar/overview.md). It opens over the page from the side the menu button is on, and shows one level of the menu at a time: a page with sub-pages opens its own level, with a back arrow and the page's name. The site setting `mobileNavigation` can show the menu in a [navigation bar](../navigation-bar/overview.md) on a narrow screen instead.
- **Editor:** A navigation rail holds the editor's main navigation: collapsed on a medium screen and expanded on a wide one. Its menu button expands it. On a narrow screen, the rail becomes a [navigation bar](../navigation-bar/overview.md).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [App bar](../app-bar/overview.md), for the header that opens the menu
- [Navigation bar](../navigation-bar/overview.md), for the menu on a narrow screen
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-rail/overview), [Specs](https://m3.material.io/components/navigation-rail/specs), [Guidelines](https://m3.material.io/components/navigation-rail/guidelines), and [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## What's missing

None.

## Open questions

None.
