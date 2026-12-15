# Navigation rail

A navigation rail holds the main destinations in a column at the side of the screen: the site's main menu, and the editor's navigation

- Use a navigation rail for the main destinations, in two variants: collapsed, expanded
- On the site: the main menu on a narrow screen, as a modal expanded rail, stored once as the `menu` global
- In the editor: the main navigation on medium and wide screens
- Its menu button expands it
- Morpheme has no navigation drawer: the expanded navigation rail takes its place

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

- **Site:** A modal expanded navigation rail shows the main menu on a narrow screen, or when the menu doesn't fit in the [app bar](../app-bar/overview.md). It opens over the page from the side the menu button is on, and shows one level of the menu at a time: a page with sub-pages opens its own level, with a back arrow and the page's name. The site setting `mobileNavigation` can show the [mobile menu](../tabs/overview.md) as tabs under the header on a narrow screen instead.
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
