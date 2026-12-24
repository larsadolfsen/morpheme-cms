# Navigation rail

A navigation rail holds the main destinations in a column at the side of the screen, like a site's main menu and an editor's navigation

- Use a navigation rail for the main destinations, in two variants: collapsed, expanded
- The expanded navigation rail replaces the navigation drawer, so there is no separate drawer component
- Two blocks are built on it: the [navigation rail](collapsed.md#as-a-block), which shows the collapsed rail, and the [navigation sidebar](expanded.md#as-a-block), which shows only the expanded rail. An editor can place either anywhere a block goes
- On the site: the main menu, a [menu](data.md) like any other, shown by the navigation sidebar block, which always has a menu button that shows it and acts like a traditional sidebar: modal on compact and medium windows, beside the content from expanded up
- In the editor: the main navigation, shown by the navigation rail block, collapsed from a medium screen up, and on a compact screen opened expanded as a modal from its menu button
- Its menu button expands it

## Variants

| Variant |
| :--- |
| [Collapsed navigation rail](collapsed.md) |
| [Expanded navigation rail](expanded.md) |

## When to use a navigation rail

1. Use a navigation rail for three to seven main destinations that people move between
2. Use a [Menu block](../../develop/blocks/menu/overview.md) to show a menu as tabs in the header
3. Use an [app bar](../app-bar/overview.md) for the header that opens the menu
4. Use a [menu](../menu/overview.md) for the sub-pages of one destination on a wide screen

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A column at the side of the screen |
| Menu button | None | Expands the rail |
| Destination icon | `icon` | The icon, shown in the collapsed rail |
| Destination label | `name`, or the page's name from `about` | The label |
| Sub-pages | `hasPart` | A level of its own, with a back arrow and the item's label |
| New tab icon | `opensInNewTab` | `open_in_new`, after the label |

## Nesting and tabs

You choose how a menu shows sub-pages, and whether it groups its pages in tabs, where you place it: on a navigation sidebar block, or on the header for the menu its menu button opens. So a site with many pages, like documentation, can split its menu into sections, and one menu can drill down in one place and fold out in another. Both can differ per breakpoint, with `breakpoints` there. See [Layout](../../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane).

| Setting | Values | What the rail shows |
| :--- | :--- | :--- |
| `nesting` | `DrillDown`, the default | One level at a time. An item with sub-pages opens its own level, with a back arrow and the item's label |
| | `FoldOut` | The sub-pages under their page, in the same list, indented. The page's row folds them in and out, and the rail keeps what you opened |
| | `Panel` | In the header, a page's sub-pages open in a wide [menu](../menu/overview.md) under it, with a column for each sub-page that has pages of its own |
| `tabs` | `Header` | A row of [tabs](../tabs/overview.md) under the header's title, one for each top-level item. The rail lists only the pages of the selected tab, like **Guides**, **Components**, or **API** |
| | `Rail` | The same tabs at the top of the rail, above the pages of the selected tab |

- **Fold-out in a collapsed rail:** a collapsed rail shows only icons, so a fold-out page opens its sub-pages in a menu beside its icon
- **Panel on a narrow screen:** a panel needs room, so below the expanded breakpoint a page with `Panel` drills down
- **Default:** the header's tabs show in the `Rail` on a compact window, where the header has no room, and in the `Header` from a medium window up, so the rail has all its height for the pages. The editor sets both with `breakpoints`: `"tabs": "Rail"` as the base and `"medium": { "tabs": "Header" }`, and can choose either place at any breakpoint
- **Tabs:** the tab that holds the current page is selected when the page opens, and choosing another tab changes only what the rail lists, not the page. A tab has a label and, in a collapsed rail, only its icon. The tabs and the list below follow each setting of `nesting`
- **One level of tabs:** a tab's own sub-pages are the first level of its list

## Items

- **No link:** an item with sub-pages and no page or address only opens them, so you can group links without making an empty page. Its level's name isn't a link
- **New tab:** an item with `opensInNewTab` shows the [Material Symbols](https://fonts.google.com/icons) `open_in_new` icon after its label, in drop-downs, tabs, and the rail, so a visitor sees it before choosing

## Where it's used

- **Site:** In the default theme, the main menu is a navigation rail. On a narrow screen, a modal expanded rail opens over the page from the side the menu button is on. From a medium screen up, a rail sits beside the content: collapsed from a medium screen up, and on a compact screen opened expanded as a modal from its menu button. By default the menu drills down: the rail shows one level at a time, and a page with sub-pages opens its own level, with a back arrow and the page's name.
- **Editor:** A navigation rail holds the editor's main navigation: collapsed from a medium screen up, and on a compact screen opened expanded as a modal from its menu button. Its menu button expands it. On a narrow screen, its menu button opens it as a modal expanded rail, as on the site.

## Example

A menu, as JSON in the `data` column of its row:

```json
{
  "@type": "SiteNavigationElement",
  "@id": "k7d2",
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
    },
    {
      "@type": "SiteNavigationElement",
      "@id": "n6d5",
      "name": "More",
      "hasPart": [
        {
          "@type": "SiteNavigationElement",
          "@id": "n7h3",
          "name": "Gift cards",
          "url": "https://example.com/gift-cards/",
          "opensInNewTab": true
        }
      ]
    }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [App bar](../app-bar/overview.md), for the header that opens the menu
- [Menu block](../../develop/blocks/menu/overview.md), for a menu as tabs in the header
- [Content types](../../develop/content-types.md#globals), for the globals
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-rail/overview), [Specs](https://m3.material.io/components/navigation-rail/specs), [Guidelines](https://m3.material.io/components/navigation-rail/guidelines), and [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## What's missing

None.

## Open questions

None.
