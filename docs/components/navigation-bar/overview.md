# Navigation bar

A navigation bar holds three to five main destinations along the bottom of a compact or medium window, each with an icon and a label

- Use a navigation bar for three to five top-level destinations of equal importance that people move between on a phone or a tablet
- It has one configuration with two layouts: [vertical](vertical.md) items on a compact window, and [horizontal](horizontal.md) items on a medium window
- It is the flexible navigation bar. Material 3 no longer recommends the baseline navigation bar, so there is no baseline bar
- The site's main menu and the editor's navigation are a [navigation rail](../navigation-rail/overview.md). An app or a theme can use a navigation bar for destinations of its own, like a shop's Home, Search, Cart, and Account

## Variants

| Layout |
| :--- |
| [Vertical navigation items](vertical.md) |
| [Horizontal navigation items](horizontal.md) |

## When to use a navigation bar

1. Use a navigation bar only on a compact or medium window. On an expanded window and larger, use a [navigation rail](../navigation-rail/overview.md)
2. On a compact window with more than five destinations, hide them behind a menu button in a modal expanded [navigation rail](../navigation-rail/overview.md) instead
3. Use [tabs](../tabs/overview.md) for related content within one page, and for fewer than three destinations
4. Keep the destinations the same on every screen, in a fixed order. They don't scroll, and a swipe doesn't move between them
5. Put it at the bottom of the window, across its full width. A [FAB](../fab/overview.md) sits above it, aligned right, and never covers it

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A surface container across the full window width, at the bottom |
| Icon | `icon` | The destination's icon, outlined, and filled on the open destination |
| Label text | `name`, or the page's name from `about` | One or two words. Every destination has one |
| Active indicator | None | A pill behind the open destination's icon, or behind its icon and label |
| Small badge | None | A dot on the icon: something new. Optional |
| Large badge | None | A count on the icon, with its label. Optional |

- **One open destination:** exactly one destination is open, and only it has the active indicator
- **Badges:** a [badge](../badge/overview.md) overlaps the icon's upper right corner, in both layouts

## Where it's used

- **Site:** the default theme's main menu is a navigation rail. Any theme or app can use the bar instead: one that wants a bottom bar on a compact or medium window reads the menu's top-level items, when there are three to five
- **Editor:** the editor's navigation is a navigation rail by default
- **Apps:** an app's own destinations, like a shop's, can be a navigation bar. See [Code](code.md)

## Example

Four destinations, as the items of a `SiteNavigationElement`, in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "shop-bar",
  "name": "Shop",
  "hasPart": [
    { "@type": "SiteNavigationElement", "@id": "b1", "name": "Home", "icon": "home", "about": { "@id": "p1" } },
    { "@type": "SiteNavigationElement", "@id": "b2", "name": "Search", "icon": "search", "about": { "@id": "p2" } },
    { "@type": "SiteNavigationElement", "@id": "b3", "name": "Cart", "icon": "shopping_cart", "about": { "@id": "p3" } },
    { "@type": "SiteNavigationElement", "@id": "b4", "name": "Account", "icon": "person", "about": { "@id": "p4" } }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail](../navigation-rail/overview.md), for the main menu on a medium window and up
- [Badge](../badge/overview.md), for the dot and the count on an icon
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-bar/overview), [Specs](https://m3.material.io/components/navigation-bar/specs), [Guidelines](https://m3.material.io/components/navigation-bar/guidelines), and [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) of navigation bars in Material 3

## What's missing

None.

## Open questions

- What does a bar that reads a menu's top-level items do with an item that has no link, and does it show `open_in_new` for one that opens in a new tab?
