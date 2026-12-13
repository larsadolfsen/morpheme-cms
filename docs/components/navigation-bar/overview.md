# Navigation bar

A navigation bar holds a few destinations at the bottom of a small screen

- Three to five destinations, each with an icon and a label
- On a narrow screen, it takes the place of the [navigation rail](../navigation-rail/overview.md): always in the editor, and on the site when `mobileNavigation` is `bar`
- A screen shows either a navigation bar or a navigation rail, never both

## Where Morpheme uses it

- **Site:** When the site setting `mobileNavigation` is `bar`, a navigation bar at the bottom of a narrow screen shows the main menu's items, each with its `icon` and `name`. Their sub-pages aren't in the bar. The menu button in the [app bar](../app-bar/overview.md) is hidden.
- **Editor:** On a narrow screen, a navigation bar holds the editor's main navigation in place of the [navigation rail](../navigation-rail/overview.md).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-bar/overview), [Specs](https://m3.material.io/components/navigation-bar/specs), [Guidelines](https://m3.material.io/components/navigation-bar/guidelines), and [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) of navigation bars in Material 3

## What's missing

None.

## Open questions

- What does the site show when `mobileNavigation` is `bar` but the main menu has fewer than three or more than five items: the modal navigation rail, or an error in the editor?
- How does a visitor reach an item's sub-pages from the bar?
