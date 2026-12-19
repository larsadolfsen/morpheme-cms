# App bar

The app bar is the header of every page, with the site's name, its main menu, and a button

- Use the app bar for the header on every page of the site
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

## When to use an app bar

1. Use an app bar for the header that every page starts with
2. Use a [toolbar](../toolbar/overview.md) for the actions of what is on screen, like an image
3. Use a [navigation rail](../navigation-rail/overview.md) for the main menu, which sits beside the content and opens from the app bar's menu button on a narrow screen

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A surface at the top of the page |
| Navigation button | None | The menu button, shown on a narrow screen |
| Title | `name` on the site | A link to the home page, beside the site's logo |
| Main menu | The main menu | Links, or the menu button on a narrow screen |
| Actions | `text` | At most two blocks, at the end of the bar |

## Menu tabs

When the menu's `tabs` is `Header`, the app bar shows a row of [tabs](../tabs/overview.md) under its title row, one for each top-level page of the main menu. They switch which pages the [navigation rail](../navigation-rail/overview.md#nesting-and-tabs) lists, and they follow the header's `scrollBehavior`. On a compact window the tabs move into the modal rail, unless the editor chose otherwise with `breakpoints`.

## Scroll behavior

- **Sticky:** the default. A sticky header, also called a pinned header, stays at the top of the window while the page scrolls, so the menu and the actions are always in reach
- **Hide on scroll:** `HideOnScroll` hides the header when the visitor scrolls down and shows it again when they scroll up, which gives the content more room. In a browser that can't tell the scroll direction from CSS, the header stays in place
- **Static:** `Static` lets the header scroll away with the page
- **Setting:** `scrollBehavior` sets one of these, and `breakpoints` can set another from a larger window up, like a sticky header on compact and a static one from expanded
- **Flexible app bars:** a medium or large flexible app bar shrinks to the height of a small app bar as the page scrolls down, and grows back at the top. Its container takes the on-scroll color
- **On-scroll color:** a bar sits flat on the page's color at the top and takes the on-scroll container color once the page scrolls under it, so a static bar, which scrolls away with the page, stays flat. The [on scroll](../../develop/behaviors/on-scroll.md) behavior sets it, the same in a site's header and in the editor
- **Motion:** with `prefers-reduced-motion`, the header changes at once and doesn't animate

## Where it's used

- **Site:** In the default theme, the app bar is the header on every page. It holds the title, the actions, and the menu button. The default theme's [main menu](../navigation-rail/overview.md) is a navigation rail: a modal expanded rail that the menu button opens on a narrow screen, and a rail beside the content from a medium screen up. A site's `mobileNavigation` setting can show the [mobile menu](../tabs/overview.md) as tabs under the header instead.
- **Editor:** In the editor, an app bar holds each screen's title and actions.

## Example

The header, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "header",
  "componentType": "SmallAppBar",
  "text": "::block{#b2k5}"
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail](../navigation-rail/overview.md), for the main menu's data
- [Content types](../../develop/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/app-bars/overview), [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), and [Accessibility](https://m3.material.io/components/app-bars/accessibility) of app bars in Material 3

## What's missing

- A Search block for the header, once the header has an editor of its own.

## Open questions

None.
