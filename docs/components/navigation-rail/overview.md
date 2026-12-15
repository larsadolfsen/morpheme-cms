# Navigation rail

A navigation rail is the sidebar: it holds the main destinations in a column at the side of the screen, like the site's main menu and the editor's navigation

- Use a navigation rail for the main destinations, in two variants: collapsed, expanded
- The expanded navigation rail is the sidebar. It replaces the navigation drawer, which Morpheme doesn't have
- On the site: the main menu, stored once as the `menu` global. A modal expanded rail on a narrow screen, and a rail beside the content from a medium screen up
- In the editor: the main navigation, collapsed on a medium screen and expanded on a wide one
- Its menu button expands it

## Variants

| Variant |
| :--- |
| [Collapsed navigation rail](collapsed.md) |
| [Expanded navigation rail](expanded.md) |

## When to use a navigation rail

1. Use a navigation rail for three to seven main destinations that people move between
2. Use [tabs](../tabs/overview.md) for the mobile menu under the header on a narrow screen
3. Use an [app bar](../app-bar/overview.md) for the header that opens the menu
4. Use a [menu](../menu/overview.md) for the sub-pages of one destination on a wide screen

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A column at the side of the screen |
| Menu button | None | Expands the rail |
| Destination icon | `icon` | The icon, shown in the collapsed rail |
| Destination label | `name`, or the page's name from `about` | The label |
| Sub-pages | `hasPart` | A level of its own, with a back arrow and the page's name |

## Where Morpheme uses it

- **Site:** The main menu is a navigation rail. On a narrow screen, a modal expanded rail opens over the page from the side the menu button is on. From a medium screen up, a rail sits beside the content: collapsed on a medium screen and expanded on a wide one. The menu drills down: the rail shows one level at a time, and a page with sub-pages opens its own level, with a back arrow and the page's name. The site setting `mobileNavigation` can show the [mobile menu](../tabs/overview.md) as tabs under the header on a narrow screen instead.
- **Editor:** A navigation rail holds the editor's main navigation: collapsed on a medium screen and expanded on a wide one. Its menu button expands it. On a narrow screen, its menu button opens it as a modal expanded rail, as on the site.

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
      "icon": "restaurant",
      "about": {
        "@id": "p3m8q"
      },
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n2r7",
          "about": {
            "@id": "p4l2n"
          }
        }
      ]
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n3c9",
      "name": "Call us",
      "icon": "call",
      "about": {
        "@id": "p7c2d"
      }
    }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [App bar](../app-bar/overview.md), for the header that opens the menu
- [Tabs](../tabs/overview.md), for the mobile menu on a narrow screen
- [Content types](../../foundations/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-rail/overview), [Specs](https://m3.material.io/components/navigation-rail/specs), [Guidelines](https://m3.material.io/components/navigation-rail/guidelines), and [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## What's missing

None.

## Open questions

None.
