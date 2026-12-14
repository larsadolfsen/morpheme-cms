# Tabs

Tabs switch between pages or views, like the mobile menu under the header

- Two variants: primary, secondary
- On the site: the mobile menu, stored once as the `mobile-menu` global
- In a page: a tabs block links a few related pages, each tab with a label and an icon
- In the editor: switching between the views of a screen

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Primary tabs](primary.md) | `PrimaryTabs` |
| [Secondary tabs](secondary.md) | `SecondaryTabs` |

## Where Morpheme uses it

- **Page:** A tabs block shows primary tabs, each a link to a page with its label and an icon. The tab of the page you're on is chosen. Put the same block on each of the pages so the tabs stay in place as you move between them.
- **Site:** When the site setting `mobileNavigation` is `tabs`, tabs show the mobile menu, a row of links under the header on a phone and a tablet. The row scrolls sideways when the links don't fit, and the open page's tab is chosen and scrolled into view.
- **Editor:** Tabs switch between the views of a screen.

## Add tabs

1. In the editor, open the insert menu and choose **Tabs**
2. Add a tab for each page, and pick its page and its icon
3. Add the same tabs to each of those pages

To add tabs from code or with AI, save a block with `componentType` `PrimaryTabs`. See [Data](data.md#tabs-block).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail](../navigation-rail/data.md#fields), for the menus' data
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/tabs/overview), [Specs](https://m3.material.io/components/tabs/specs), [Guidelines](https://m3.material.io/components/tabs/guidelines), and [Accessibility](https://m3.material.io/components/tabs/accessibility) of tabs in Material 3

## What's missing

None.

## Open questions

None.
