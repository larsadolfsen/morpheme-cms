# Tabs

Tabs switch between pages or views, like the pages of a menu

- Use tabs to switch between a few related pages or views, in two variants: primary, secondary
- On the site: a [Menu block](../../develop/blocks/menu/overview.md) shows a menu as tabs in the header
- In a page: a tabs block links a few related pages, each tab with a label and an icon
- In the editor: switching between the views of a screen

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Primary tabs](primary.md) | `PrimaryTabs` |
| [Secondary tabs](secondary.md) | `SecondaryTabs` |

## When to use tabs

1. Use primary tabs for the main pages, or for a few related pages that should stay one click apart
2. Use secondary tabs only below primary tabs, to split one page further
3. Use a [navigation rail](../navigation-rail/overview.md) for more than a few destinations
4. Use a [button group](../button-group/overview.md) to choose between options, not to move between pages

## Anatomy

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | None | A row of tabs |
| Tab label | `name` on the `ListItem`, or the page's name | The label |
| Tab icon | `icon` | An icon above the label |
| Link | `item` | The page the tab opens |
| New tab icon | `opensInNewTab` on a menu's item | `open_in_new`, after the label |
| Active indicator | None | Marks the tab of the page you're on |

## Where it's used

- **Page:** A tabs block shows primary tabs, each a link to a page with its label and an icon. The tab of the page you're on is chosen. Put the same block on each of the pages so the tabs stay in place as you move between them.
- **Site:** A [Menu block](../../develop/blocks/menu/overview.md) shows a menu as tabs in an app bar. The row scrolls sideways when the links don't fit, and the open page's tab is chosen and scrolled into view. A tab whose item has `opensInNewTab` opens in a new tab and has the `open_in_new` icon after its label.
- **Editor:** Tabs switch between the views of a screen.
- **Pages or content:** a tab links to a page or switches content, depending on the block it's in. In the header and in a tabs block it links to a page.

## Add tabs

1. In the editor, open the insert menu and choose **Tabs**
2. Add a tab for each page, and pick its page and its icon
3. Add the same tabs to each of those pages

To add tabs from code or with AI, save a block with `componentType` `PrimaryTabs`. See [Data](data.md#tabs-block).

## Add tabs

1. In the editor, open the insert menu and choose **Tabs**
2. Add a tab for each page, and pick its page and its icon
3. Add the same tabs to each of those pages

To add tabs from code or with AI, save a block with `componentType` `PrimaryTabs`. See [Data](data.md#tabs-block).

## Example

A tabs block with two tabs, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7t3",
  "componentType": "PrimaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t1q8",
      "position": 1,
      "name": "Overview",
      "icon": "info",
      "item": { "@id": "p8x2k" }
    },
    {
      "@type": "ListItem",
      "@id": "t2w5",
      "position": 2,
      "name": "Code",
      "icon": "code",
      "item": { "@id": "p3m7d" }
    }
  ]
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Navigation rail](../navigation-rail/data.md#fields), for the menus' data
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/tabs/overview), [Specs](https://m3.material.io/components/tabs/specs), [Guidelines](https://m3.material.io/components/tabs/guidelines), and [Accessibility](https://m3.material.io/components/tabs/accessibility) of tabs in Material 3

## What's missing

- How a block with panel tabs is built from the tabs component.

## Open questions

None.
