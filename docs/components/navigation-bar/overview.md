# Navigation bar

A navigation bar holds a few destinations at the bottom of a small screen

- Three to five destinations, each with an icon and a label
- On a narrow screen, it takes the place of the [navigation rail](../navigation-rail/overview.md): always in the editor, and on the site when `mobileNavigation` is `bar`
- A screen shows either a navigation bar or a navigation rail, never both

## Where Morpheme uses it

- **Site:** When the site setting `mobileNavigation` is `bar`, a navigation bar at the bottom of a narrow screen shows the main menu's items, each with its `icon` and `name`. Their sub-pages aren't in the bar. The menu button in the [app bar](../app-bar/overview.md) is hidden.
- **Editor:** On a narrow screen, a navigation bar holds the editor's main navigation in place of the [navigation rail](../navigation-rail/overview.md).

## Three to five items

A navigation bar holds three to five destinations, as in Material 3. In the base theme:

- **The choice:** the editor offers **Navigation bar** only when the main menu has three to five items
- **Fallback:** when the menu later has fewer or more, phones show the [modal navigation rail](../navigation-rail/expanded.md), and the editor says why, like "The navigation bar needs 3 to 5 items. The menu has 7, so phones show the rail"
- **Never blocked:** adding a menu item is never refused because of the phone's layout
- **Other themes:** a theme may replace the mobile navigation with its own, as [Themes](../../develop/themes.md#make-a-theme) says. The menu's data stays the same

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-bar/overview), [Specs](https://m3.material.io/components/navigation-bar/specs), [Guidelines](https://m3.material.io/components/navigation-bar/guidelines), and [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) of navigation bars in Material 3

## What's missing

None.

## Open questions

- How does a visitor reach an item's sub-pages from the bar?
